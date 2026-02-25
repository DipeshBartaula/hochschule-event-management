import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MatchingService } from './matching.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { CreateProfileDto } from './dto/create-profile.dto';
import { SendRequestDto } from './dto/send-request.dto';
import { RespondRequestDto } from './dto/respond-request.dto';
import { CoffeeBuddyRequestStatus } from '@prisma/client';

@Injectable()
export class CoffeeBuddiesService {
  constructor(
    private prisma: PrismaService,
    private matchingService: MatchingService,
    private notificationsService: NotificationsService,
    private notificationsGateway: NotificationsGateway,
  ) {}

  async getTags() {
    return this.prisma.tag.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async createOrUpdateProfile(userId: number, dto: CreateProfileDto) {
    const existingProfile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
    });

    await this.prisma.userInterest.deleteMany({
      where: { user_id: userId },
    });

    await this.prisma.userInterest.createMany({
      data: dto.category_ids.map((category_id) => ({
        user_id: userId,
        category_id,
      })),
    });

    await this.prisma.userTag.deleteMany({
      where: { user_id: userId },
    });

    await this.prisma.userTag.createMany({
      data: dto.tag_ids.map((tag_id) => ({
        user_id: userId,
        tag_id,
      })),
    });

    if (existingProfile) {
      return this.prisma.coffeeBuddyProfile.update({
        where: { user_id: userId },
        data: {
          bio: dto.bio,
          location_preference: dto.location_preference,
          is_active: dto.is_active,
        },
        include: {
          User: {
            include: {
              UserInterest: {
                include: { Category: true },
              },
              UserTag: {
                include: { Tag: true },
              },
            },
          },
        },
      });
    } else {
      return this.prisma.coffeeBuddyProfile.create({
        data: {
          user_id: userId,
          bio: dto.bio,
          location_preference: dto.location_preference,
          is_active: dto.is_active,
        },
        include: {
          User: {
            include: {
              UserInterest: {
                include: { Category: true },
              },
              UserTag: {
                include: { Tag: true },
              },
            },
          },
        },
      });
    }
  }

  async getProfile(userId: number) {
    const profile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
      include: {
        User: {
          include: {
            UserInterest: {
              include: { Category: true },
            },
            UserTag: {
              include: { Tag: true },
            },
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Coffee Buddy profile not found');
    }

    return profile;
  }

  async getMatches(userId: number, minScore?: number, limit?: number) {
    const profile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
    });

    if (!profile) {
      throw new NotFoundException('Please create a Coffee Buddy profile first');
    }

    if (!profile.is_active) {
      throw new BadRequestException('Your Coffee Buddy profile is not active');
    }

    return this.matchingService.findMatches(userId, minScore, limit);
  }

  async sendRequest(
    senderId: number,
    receiverUserId: number,
    dto: SendRequestDto,
  ) {
    const senderProfile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: senderId },
    });

    const receiverProfile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: receiverUserId },
    });

    if (!senderProfile) {
      throw new NotFoundException(
        'You need to create a Coffee Buddy profile first',
      );
    }

    if (!receiverProfile) {
      throw new NotFoundException(
        'Receiver does not have a Coffee Buddy profile',
      );
    }

    if (!receiverProfile.is_active) {
      throw new BadRequestException('Receiver profile is not active');
    }

    const existingRequest = await this.prisma.coffeeBuddyRequest.findUnique({
      where: {
        sender_id_receiver_id: {
          sender_id: senderProfile.profile_id,
          receiver_id: receiverProfile.profile_id,
        },
      },
    });

    if (existingRequest) {
      throw new BadRequestException('Connection request already sent');
    }

    const request = await this.prisma.coffeeBuddyRequest.create({
      data: {
        sender_id: senderProfile.profile_id,
        receiver_id: receiverProfile.profile_id,
        message: dto.message,
        status: CoffeeBuddyRequestStatus.Pending,
      },
      include: {
        Sender: {
          include: { User: true },
        },
        Receiver: {
          include: { User: true },
        },
      },
    });

    const notification = await this.notificationsService.createNotification(
      receiverUserId,
      'coffee_buddy_request',
      `${request.Sender.User.full_name} sent you a Coffee Buddy request!`,
    );

    this.notificationsGateway.sendNotificationToUser(receiverUserId, {
      type: 'coffee_buddy_request',
      message: notification.message,
      notification_id: notification.notification_id,
    });

    return request;
  }

  async respondToRequest(
    userId: number,
    requestId: number,
    dto: RespondRequestDto,
  ) {
    const request = await this.prisma.coffeeBuddyRequest.findUnique({
      where: { request_id: requestId },
      include: {
        Sender: true,
        Receiver: true,
      },
    });

    if (!request) {
      throw new NotFoundException('Connection request not found');
    }

    if (request.Receiver.user_id !== userId) {
      throw new ForbiddenException(
        'You can only respond to requests sent to you',
      );
    }

    if (request.status !== CoffeeBuddyRequestStatus.Pending) {
      throw new BadRequestException('Request has already been responded to');
    }

    const updatedRequest = await this.prisma.coffeeBuddyRequest.update({
      where: { request_id: requestId },
      data: {
        status:
          dto.action === 'accept'
            ? CoffeeBuddyRequestStatus.Accepted
            : CoffeeBuddyRequestStatus.Rejected,
        responded_at: new Date(),
      },
      include: {
        Sender: {
          include: { User: true },
        },
        Receiver: {
          include: { User: true },
        },
      },
    });

    if (dto.action === 'accept') {
      const existingChatGroup = await this.prisma.chatGroup.findFirst({
        where: {
          type: 'Private',
          is_active: true,
          AND: [
            {
              ChatGroupMember: {
                some: { user_id: request.Sender.user_id },
              },
            },
            {
              ChatGroupMember: {
                some: { user_id: request.Receiver.user_id },
              },
            },
          ],
        },
      });

      const chatGroup =
        existingChatGroup ??
        (await this.prisma.chatGroup.create({
          data: {
            type: 'Private',
            is_active: true,
            ChatGroupMember: {
              create: [
                { user_id: request.Sender.user_id },
                { user_id: request.Receiver.user_id },
              ],
            },
          },
        }));

      // notifying connted users if any of them is online
      const senderNotification =
        await this.notificationsService.createNotification(
          updatedRequest.Sender.user_id,
          'coffee_buddy_connected',
          `${updatedRequest.Receiver.User.full_name} accepted your Coffee Buddy request! Start chatting now.`,
        );

      this.notificationsGateway.sendNotificationToUser(
        updatedRequest.Sender.user_id,
        {
          type: 'coffee_buddy_connected',
          message: senderNotification.message,
          notification_id: senderNotification.notification_id,
        },
      );

      await this.notificationsService.createNotification(
        updatedRequest.Receiver.user_id,
        'coffee_buddy_connected',
        `You connected with ${updatedRequest.Sender.User.full_name}! Start chatting now.`,
      );

      return {
        ...updatedRequest,
        chat_group_id: chatGroup.chat_group_id,
      };
    }

    return updatedRequest;
  }

  async getConnections(userId: number) {
    const profile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
    });

    if (!profile) {
      throw new NotFoundException('Coffee Buddy profile not found');
    }

    const sentRequests = await this.prisma.coffeeBuddyRequest.findMany({
      where: {
        sender_id: profile.profile_id,
        status: CoffeeBuddyRequestStatus.Accepted,
      },
      include: {
        Receiver: {
          include: { User: true },
        },
      },
    });

    const receivedRequests = await this.prisma.coffeeBuddyRequest.findMany({
      where: {
        receiver_id: profile.profile_id,
        status: CoffeeBuddyRequestStatus.Accepted,
      },
      include: {
        Sender: {
          include: { User: true },
        },
      },
    });

    return [
      ...sentRequests.map((req) => ({
        user: req.Receiver.User,
        connected_at: req.responded_at,
      })),
      ...receivedRequests.map((req) => ({
        user: req.Sender.User,
        connected_at: req.responded_at,
      })),
    ];
  }

  async getRequests(userId: number, status?: string) {
    const profile = await this.prisma.coffeeBuddyProfile.findUnique({
      where: { user_id: userId },
    });

    if (!profile) {
      throw new NotFoundException('Coffee Buddy profile not found');
    }

    const whereClause = status
      ? { status: status as any } // TODO: fix any cast
      : { status: CoffeeBuddyRequestStatus.Pending };

    const sentRequests = await this.prisma.coffeeBuddyRequest.findMany({
      where: {
        sender_id: profile.profile_id,
        ...whereClause,
      },
      include: {
        Receiver: {
          include: { User: true },
        },
      },
    });

    const receivedRequests = await this.prisma.coffeeBuddyRequest.findMany({
      where: {
        receiver_id: profile.profile_id,
        ...whereClause,
      },
      include: {
        Sender: {
          include: { User: true },
        },
      },
    });

    return {
      sent: sentRequests,
      received: receivedRequests,
    };
  }
}
