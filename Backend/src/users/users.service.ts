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
        Event: { select: { event_id: true, title: true } },
      },
      orderBy: {
        Event: { event_date: 'desc' },
      },
    });

    return participations.map((p) => ({
      eventId: p.Event.event_id,
      eventName: p.Event.title,
      status: 'Confirmed',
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
}
