import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, Prisma } from '@prisma/client';
import { User_role } from '@prisma/client';
import { ChatService } from '../chat/chat.service';

export type SafeUser = Omit<User, 'password_hash'>;

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private chatService: ChatService,
  ) { }

  private removePassword(user: User | null): SafeUser | null {
    if (!user) {
      return null;
    }

    const { password_hash: _passwordHash, ...safeUser } = user;
    void _passwordHash;
    return safeUser;
  }

  async findAll(): Promise<SafeUser[]> {
    const users = await this.prisma.user.findMany();
    return users.map((user) => this.removePassword(user)!);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(userId: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { user_id: userId } });
  }

  sanitize(user: User | null): SafeUser | null {
    return this.removePassword(user);
  }

  async createUser(email: string, password_hash: string, full_name: string, phone_number: string, role: User_role): Promise<User> {
    return this.prisma.user.create({
      data: {
        full_name,
        email,
        phone_number,
        password_hash,
        role,
      },
    });
  }

  async getMyEvents(
    userId: number,
    query: { filter?: 'Upcoming' | 'Past'; search?: string },
  ) {
    const now = new Date();
    let dateFilter = {};
    if (query.filter === 'Upcoming') dateFilter = { gte: now };
    if (query.filter === 'Past') dateFilter = { lt: now };

    const searchFilter = query.search ? { contains: query.search } : undefined;

    const participations = await this.prisma.participation.findMany({
      where: {
        user_id: userId,
        status: { in: ['Registered', 'Attended'] },
        Event: {
          event_date: dateFilter,
          title: searchFilter,
        },
      },
      include: {
        Event: { 
          select: { 
            event_id: true, 
            title: true, 
            ChatGroup: true,
            status: true,
            reviews_disabled_at: true,
            location: true,
            event_date: true,
            event_start_time: true,
            event_end_time: true,
          } 
        },
      },
      orderBy: {
        Event: { event_date: 'desc' },
      },
    });

    return participations.map((p) => ({
      eventId: p.Event.event_id,
      eventName: p.Event.title,
      status: p.status,
      chatGroupId: p.Event.ChatGroup?.chat_group_id || null,
      qr_code: p.qr_check_in_token,
      eventStatus: p.Event.status,
      reviewsDisabledAt: p.Event.reviews_disabled_at,
      location: p.Event.location,
      eventDate: p.Event.event_date,
      eventStartTime: p.Event.event_start_time,
      eventEndTime: p.Event.event_end_time,
    }));
  }

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });
    return this.sanitize(user);
  }

  async getUserChats(userId: number) {
    return this.chatService.getUsersInbox(userId);
  }

  async getChatMessages(userId: number, eventId: number) {
    const chatGroup = await this.prisma.chatGroup.findFirst({
      where: {
        event_id: eventId,
        type: 'Event',
      },
    });

    if (!chatGroup) {
      throw new NotFoundException('Chat group not found for this event');
    }

    const membership = await this.prisma.chatGroupMember.findUnique({
      where: {
        chat_group_id_user_id: {
          chat_group_id: chatGroup.chat_group_id,
          user_id: userId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this chat');
    }

    return this.chatService.getRecentMessages(chatGroup.chat_group_id, undefined, 50);
  }
  async findUsersForAdmin(params: {
    page: number;
    limit: number;
    search?: string;
    status?: string;
    role?: string;
  }) {
    const { page, limit, search, status, role } = params;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { full_name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && status !== 'all') {
      where.verified_status = status === 'active';
    }

    if (role && role !== 'all') {
      where.role = role as User_role;
    }

    // Get users with pagination
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { joined_date: 'desc' },
        select: {
          user_id: true,
          full_name: true,
          email: true,
          phone_number: true,
          role: true,
          verified_status: true,
          joined_date: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateUserStatus(userId: number, verified_status: boolean): Promise<SafeUser> {
    const updatedUser = await this.prisma.user.update({
      where: { user_id: userId },
      data: { verified_status },
    });

    return this.removePassword(updatedUser)!;
  }

  async getUserProfile(userId: number) {
    // Get user basic info
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        full_name: true,
        email: true,
        phone_number: true,
        role: true,
        verified_status: true,
        joined_date: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Get user statistics
    const [eventsCreated, eventsAttended, participations] = await Promise.all([
      // Events created (for EventOwners)
      this.prisma.event.count({
        where: { owner_id: userId },
      }),
      
      // Events attended
      this.prisma.participation.count({
        where: { 
          user_id: userId,
          status: 'Attended'
        },
      }),
      
      // Recent participations with event details
      this.prisma.participation.findMany({
        where: { user_id: userId },
        take: 5,
        orderBy: { timestamp: 'desc' },
        include: {
          Event: {
            select: {
              event_id: true,
              title: true,
              event_date: true,
              status: true,
            },
          },
        },
      }),
    ]);

    // Get recent events created (for EventOwners)
    let recentEventsCreated: any[] = [];
    if (user.role === 'EventOwner') {
      recentEventsCreated = await this.prisma.event.findMany({
        where: { owner_id: userId },
        take: 5,
        orderBy: { created_at: 'desc' },
        select: {
          event_id: true,
          title: true,
          event_date: true,
          status: true,
          created_at: true,
        },
      });
    }

    // Calculate average rating for events created by this user
    let averageRating: number | null = null;
    if (user.role === 'EventOwner') {
      const ratingStats = await this.prisma.review.aggregate({
        where: {
          Event: {
            owner_id: userId,
          },
        },
        _avg: {
          rating: true,
        },
      });
      averageRating = ratingStats._avg.rating ? Math.round(ratingStats._avg.rating * 10) / 10 : null;
    }

    return {
      ...user,
      stats: {
        eventsCreated,
        eventsAttended,
        averageRating,
      },
      recentEventsCreated,
      recentEventsAttended: participations,
    };
  }
}
