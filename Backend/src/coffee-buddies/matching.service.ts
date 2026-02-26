import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { FEATURE_WEIGHTS } from './configs';

@Injectable()
export class MatchingService {
  private readonly logger = new Logger(MatchingService.name);

  constructor(
    private prisma: PrismaService,
    private notificationsGateway: NotificationsGateway,
    private notificationsService: NotificationsService,
  ) {}

  async findMatches(userId: number, minScore: number = 50, limit: number = 20) {
    const userProfile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
    });

    if (!userProfile) {
      this.logger.warn(`Missing coffee buddy profile for user ${userId}`);
      return [];
    }

    const storedMatches = await this.prisma.coffeeBuddyMatch.findMany({
      where: {
        profile_id: userProfile.profile_id,
        match_score: { gte: minScore },
      },
      include: {
        MatchedProfile: {
          include: { User: true },
        },
      },
      orderBy: { match_score: 'desc' },
      take: limit,
    });

    const allRequests = await this.prisma.coffeeBuddyRequest.findMany({
      where: {
        OR: [
          { sender_id: userProfile.profile_id },
          { receiver_id: userProfile.profile_id },
        ],
      },
      select: {
        sender_id: true,
        receiver_id: true,
        status: true,
        request_id: true,
      },
    });

    const matches = await Promise.all(
      storedMatches.map(async (match) => {
        const candidate = match.MatchedProfile;

        const sharedEvents = await this.getSharedUpcomingEvents(
          userId,
          candidate.user_id,
        );

        const sharedCategories = await this.getSharedCategories(
          userId,
          candidate.user_id,
        );

        const sharedTags = await this.getSharedTags(userId, candidate.user_id);

        const connectionRequest = allRequests.find(
          (req) =>
            (req.sender_id === userProfile.profile_id &&
              req.receiver_id === candidate.profile_id) ||
            (req.receiver_id === userProfile.profile_id &&
              req.sender_id === candidate.profile_id),
        );

        let connectionStatus: string | null = null;
        let requestId: number | null = null;
        let isSender: boolean | null = null;

        if (connectionRequest) {
          connectionStatus = connectionRequest.status;
          requestId = connectionRequest.request_id;
          isSender = connectionRequest.sender_id === userProfile.profile_id;
        }

        return {
          user: {
            user_id: candidate.User.user_id,
            full_name: candidate.User.full_name,
            email: candidate.User.email,
          },
          profile: {
            bio: candidate.bio,
            location_preference: candidate.location_preference,
          },
          matchScore: match.match_score,
          sharedCategories,
          sharedTags,
          sharedUpcomingEvents: sharedEvents,
          hasUpcomingEventOverlap: sharedEvents.length > 0,
          connectionStatus,
          requestId,
          isSender,
        };
      }),
    );

    return matches.sort((a, b) => {
      if (a.hasUpcomingEventOverlap && !b.hasUpcomingEventOverlap) return -1;
      if (!a.hasUpcomingEventOverlap && b.hasUpcomingEventOverlap) return 1;
      return b.matchScore - a.matchScore;
    });
  }

  /* Normalizes user interests and behaviour into a weighted vector.
  features used: categories, tags, past events, upcoming events, preferences
  weights : 0.25, 0.25, 0.2, 0.2, 0.1*/

  private async buildCompleteVector(userId: number): Promise<number[]> {
    const [categories, tags, pastEvents, upcomingEvents, preferences] =
      await Promise.all([
        this.buildCategoryVector(userId),
        this.buildTagVector(userId),
        this.buildPastParticipationVector(userId),
        this.buildUpcomingEventVector(userId),
        this.buildPreferenceVector(userId),
      ]);

    return [
      ...categories.map((v) => v * FEATURE_WEIGHTS.CATEGORY),
      ...tags.map((v) => v * FEATURE_WEIGHTS.TAG),
      ...pastEvents.map((v) => v * FEATURE_WEIGHTS.PAST_EVENT),
      ...upcomingEvents.map((v) => v * FEATURE_WEIGHTS.UPCOMING_EVENT),
      ...preferences.map((v) => v * FEATURE_WEIGHTS.PREFERENCE),
    ];
  }

  private async buildCategoryVector(userId: number): Promise<number[]> {
    const allCategories = await this.prisma.category.findMany();
    const userInterests = await this.prisma.userInterest.findMany({
      where: { user_id: userId },
    });

    const interestIds = new Set(userInterests.map((i) => i.category_id));

    return allCategories.map((cat) =>
      interestIds.has(cat.category_id) ? 1 : 0,
    );
  }

  private async buildTagVector(userId: number): Promise<number[]> {
    const allTags = await this.prisma.tag.findMany();
    const userTags = await this.prisma.userTag.findMany({
      where: { user_id: userId },
    });

    const tagIds = new Set(userTags.map((t) => t.tag_id));

    return allTags.map((tag) => (tagIds.has(tag.tag_id) ? 1 : 0));
  }

  private async buildPastParticipationVector(
    userId: number,
  ): Promise<number[]> {
    const allCategories = await this.prisma.category.findMany();

    const participations = await this.prisma.participation.findMany({
      where: {
        user_id: userId,
        status: 'Attended',
        Event: {
          event_date: { lt: new Date() },
        },
      },
      include: { Event: true },
    });

    const categoryCounts = new Map<number, number>();
    participations.forEach((p) => {
      const catId = p.Event.category_id;
      categoryCounts.set(catId, (categoryCounts.get(catId) || 0) + 1);
    });

    const total = participations.length || 1;

    return allCategories.map(
      (cat) => (categoryCounts.get(cat.category_id) || 0) / total,
    );
  }

  private async buildUpcomingEventVector(userId: number): Promise<number[]> {
    const upcomingEvents = await this.prisma.participation.findMany({
      where: {
        user_id: userId,
        status: 'Registered',
        Event: {
          event_date: { gte: new Date() },
          status: 'Approved',
        },
      },
      select: { event_id: true },
    });

    const eventIds = upcomingEvents.map((p) => p.event_id);

    const allUpcomingEvents = await this.prisma.event.findMany({
      where: {
        event_date: { gte: new Date() },
        status: 'Approved',
      },
      select: { event_id: true },
    });

    return allUpcomingEvents.map((e) =>
      eventIds.includes(e.event_id) ? 1 : 0,
    );
  }

  private async buildPreferenceVector(userId: number): Promise<number[]> {
    const eventTypes = await this.prisma.event.findMany({
      select: { event_type: true },
      distinct: ['event_type'],
    });

    const userEventTypes = await this.prisma.participation.findMany({
      where: { user_id: userId, status: 'Attended' },
      include: { Event: { select: { event_type: true } } },
    });

    const typeCounts = new Map<string, number>();
    userEventTypes.forEach((p) => {
      const type = p.Event.event_type;
      typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
    });

    const total = userEventTypes.length || 1;

    return eventTypes.map((et) => (typeCounts.get(et.event_type) || 0) / total);
  }


   /* cosine similarity works for different length vectors
       but comparing length of vectors here is to make sure 
     no new categories, tags, or event are added during vector generation */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      this.logger.error('Different length vectors in cosine similarity');
      throw new Error('Vectors must have the same length');
    }

    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

    if (magA === 0 || magB === 0) return 0;

    return dotProduct / (magA * magB);
  }

  private async getSharedUpcomingEvents(userId1: number, userId2: number) {
    const user1Events = await this.prisma.participation.findMany({
      where: {
        user_id: userId1,
        status: 'Registered',
        Event: {
          event_date: { gte: new Date() },
          status: 'Approved',
        },
      },
      select: { event_id: true },
    });

    const user1EventIds = user1Events.map((p) => p.event_id);

    return this.prisma.event.findMany({
      where: {
        event_id: { in: user1EventIds },
        event_date: { gte: new Date() },
        status: 'Approved',
        Participation: {
          some: {
            user_id: userId2,
            status: 'Registered',
          },
        },
      },
      include: { Category: true },
    });
  }

  private async getSharedCategories(userId1: number, userId2: number) {
    const user1Interests = await this.prisma.userInterest.findMany({
      where: { user_id: userId1 },
      include: { Category: true },
    });

    const user2Interests = await this.prisma.userInterest.findMany({
      where: { user_id: userId2 },
    });

    const user2CategoryIds = new Set(user2Interests.map((i) => i.category_id));

    return user1Interests
      .filter((i) => user2CategoryIds.has(i.category_id))
      .map((i) => i.Category.name);
  }

  private async getSharedTags(u1: number, u2: number) {
    const user1Tags = await this.prisma.userTag.findMany({
      where: { user_id: u1 },
      include: { Tag: true },
    });

    const user2Tags = await this.prisma.userTag.findMany({
      where: { user_id: u2 },
    });

    const user2TagIds = new Set(user2Tags.map((t) => t.tag_id));

    return user1Tags
      .filter((t) => user2TagIds.has(t.tag_id))
      .map((t) => t.Tag.name);
  }

  async runBatchRecommendations(
    minScore: number = 50,
  ): Promise<{ processed: number; newMatches: number }> {
    const activeProfiles = await this.prisma.coffeeBuddyProfile.findMany({
      where: { is_active: true },
      include: { User: true },
    });

    let totalNewMatches = 0;

    for (const profile of activeProfiles) {
      const matches = await this.findMatchesForProfile(
        profile.user_id,
        minScore,
      );

      for (const match of matches) {
        const existingMatch = await this.prisma.coffeeBuddyMatch.findUnique({
          where: {
            profile_id_matched_profile_id: {
              profile_id: profile.profile_id,
              matched_profile_id: match.profileId,
            },
          },
        });

        if (!existingMatch) {
          await this.prisma.coffeeBuddyMatch.create({
            data: {
              profile_id: profile.profile_id,
              matched_profile_id: match.profileId,
              match_score: match.matchScore,
              notified_at: new Date(),
            },
          });

          const notification =
            await this.notificationsService.createNotification(
              profile.user_id,
              'coffee_buddy_recommendation',
              `New Coffee Buddy match found: ${match.userName} (${match.matchScore}% match)`,
            );

          this.notificationsGateway.sendNotificationToUser(profile.user_id, {
            type: 'coffee_buddy_recommendation',
            message: notification.message,
            notification_id: notification.notification_id,
          });

          totalNewMatches++;
        }
      }
    }

    return {
      processed: activeProfiles.length,
      newMatches: totalNewMatches,
    };
  }

  private async findMatchesForProfile(
    userId: number,
    minScore: number,
  ): Promise<
    Array<{ profileId: number; matchScore: number; userName: string }>
  > {
    const userProfile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
    });

    if (!userProfile) {
      this.logger.warn(`Missing coffee buddy profile for user ${userId}`);
      return [];
    }

    const candidates = await this.prisma.coffeeBuddyProfile.findMany({
      where: {
        is_active: true,
        user_id: { not: userId },
      },
      include: { User: true },
    });

    const userVector = await this.buildCompleteVector(userId);

    const matches: Array<{
      profileId: number;
      matchScore: number;
      userName: string;
    }> = [];

    for (const candidate of candidates) {
      const candidateVector = await this.buildCompleteVector(candidate.user_id);
      const score = this.cosineSimilarity(userVector, candidateVector);
      const matchScore = Math.round(score * 100);

      if (matchScore >= minScore) {
        matches.push({
          profileId: candidate.profile_id,
          matchScore,
          userName: candidate.User.full_name,
        });
      }
    }

    return matches;
  }
}
