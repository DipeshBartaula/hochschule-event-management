import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventSearchEngine, SearchOptions } from './events.search';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    private searchEngine: EventSearchEngine,
  ) {}

  findAll() {
    return this.prisma.event.findMany();
  }

  findOne(eventId: number) {
    return this.prisma.event.findUnique({
      where: { event_id: eventId },
    });
  }

  searchByTitle(options: SearchOptions) {
    return this.searchEngine.searchByTitle(options);
  }

  async joinevent(user_id: number, event_id: number) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const event = await tx.event.findUnique({
          where: { event_id },
        });

        if (!event) {
          throw new Error('Event not found');
        }

        const user = await tx.user.findUnique({
          where: { user_id },
        });

        if (!user) {
          throw new Error('User not found');
        }

        const existingParticipation = await tx.participation.findFirst({
          where: {
            user_id: user_id,
            event_id: event_id,
          },
        });

        if (existingParticipation) {
          throw new Error('User already joined this event');
        }

        await tx.participation.create({
          data: {
            user_id: user_id,
            event_id: event_id,
          },
        });

        const chat_group = await tx.chatGroup.findFirst({
          where: {
            event_id: event_id,
            type: 'Event',
          },
        });

        if (!chat_group) {
          throw new Error('Chat group for event not found');
        }

        await tx.chatGroupMember.create({
          data: {
            user_id: user_id,
            chat_group_id: chat_group.chat_group_id,
          },
        });

        return { message: 'User joined event successfully' };
      });
    } catch (error) {
      throw new Error(error.message);
    }
  }
}
