import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ParticipantsService {
  constructor(private prisma: PrismaService) {}

  getEventsParticipants(eventId: number) {
    return this.prisma.participation.findMany({
      where: { event_id: eventId },
      include: { User: true },
    });
  }

  getUserParticipations(userId: number) {
    return this.prisma.participation.findMany({
      where: { user_id: userId },
      include: { Event: true },
    });
  }

  async createParticipant(userId: number, eventId: number) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });
    if (!event) {
      throw new BadRequestException('Event does not exist');
    }

    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });
    if (!user) {
      throw new BadRequestException('User does not exist');
    }

    if (!user.email.toLowerCase().endsWith('hs-fulda.de')) {
      throw new BadRequestException(
        'Only HS-Fulda university emails (hs-fulda.de) are allowed',
      );
    }

    const existing = await this.prisma.participation.findUnique({
      where: {
        user_id_event_id: {
          user_id: userId,
          event_id: eventId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('You have already joined this event');
    }

    return this.prisma.participation.create({
      data: {
        user_id: userId,
        event_id: eventId,
      },
      include: {
        Event: true,
        User: true,
      },
    });
  }
}
