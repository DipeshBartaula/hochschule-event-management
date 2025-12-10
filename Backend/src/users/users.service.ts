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

    // Determine date filter based on 'Upcoming' or 'Past'
    let dateFilter = {};
    if (query.filter === 'Upcoming') dateFilter = { gte: now };
    if (query.filter === 'Past') dateFilter = { lt: now };

    // Determine search filter
    const searchFilter = query.search ? { contains: query.search } : undefined;

    const participations = await this.prisma.participation.findMany({
      where: {
        user_id: userId,
        status: { in: ['Registered', 'Attended'] }, // Only show valid registrations
        Event: {
          event_date: dateFilter,
          title: searchFilter,
        },
      },
      include: {
        Event: { select: { event_id: true, title: true } },
      },
      orderBy: {
        Event: { event_date: 'desc' },
      },
    });

    // Format the response
    return participations.map((p) => ({
      eventId: p.Event.event_id,
      eventName: p.Event.title,
      status: 'Confirmed', // We treat Registered/Attended as confirmed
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
    // 1. Find the chat group for this event
    const chatGroup = await this.prisma.chatGroup.findFirst({
      where: {
        event_id: eventId,
        type: 'Event',
      },
    });

    if (!chatGroup) {
      throw new NotFoundException('Chat group not found for this event');
    }

    // 2. Verify user is a member of this chat group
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

    // 3. Get messages (reusing existing service method or calling Prisma directly if service doesn't have exact match)
    // ChatService.getRecentMessages takes chat_group_id
    return this.chatService.getRecentMessages(chatGroup.chat_group_id, undefined, 50); // Limit 50 for now
  }
}
