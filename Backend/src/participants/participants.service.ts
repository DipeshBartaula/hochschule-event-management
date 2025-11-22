import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ParticipantsService {
  constructor(private prisma: PrismaService) {}

  getEventsParticipants(eventId: number) {
    return this.prisma.eventParticipant.findMany({
      where: { eventid: eventId },
      include: { user: true },
    });
  }

  getUserParticipations(userId: number) {
    return this.prisma.eventParticipant.findMany({
      where: { userid: userId },
      include: { event: true },
    });
  }

  createParticipant(userId: number, eventId: number) {
    return this.prisma.eventParticipant.create({
      data: {
        userid: userId,
        eventid: eventId,
      },
    });
  }
}
