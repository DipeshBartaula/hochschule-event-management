import { Injectable,BadRequestException } from '@nestjs/common';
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

  // Create participant with validation
  async createParticipant(
    userId: number,
    eventId: number,
    firstName: string,
    lastName: string,
    email: string,
    phoneNumber: string,
  ) {
    // Email must end with hs-fulda.de
    if (!email.toLowerCase().endsWith('hs-fulda.de')) {
      throw new BadRequestException(
        'Only HS-Fulda university emails (hs-fulda.de) are allowed',
      );
    }

    // Check if event exists
    const event = await this.prisma.event.findUnique({
      where: { eventid: eventId },
    });
    if (!event) {
      throw new BadRequestException('Event does not exist');
    }

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { userid: userId },
    });
    if (!user) {
      throw new BadRequestException('User does not exist');
    }

    // Check duplicate registration
    const existing = await this.prisma.eventParticipant.findFirst({
      where: {
        userid: userId,
        eventid: eventId,
      },
    });

    if (existing) {
      throw new BadRequestException('You have already joined this event');
    }

    // Check duplicate email per event
    const existingEmail = await this.prisma.eventParticipant.findFirst({
      where: {
        eventid: eventId,
        email: email,
      },
    });

    if (existingEmail) {
      throw new BadRequestException(
        'This email is already registered for this event',
      );
    }

    // Save participant
    return this.prisma.eventParticipant.create({
      data: {
        userid: userId,
        eventid: eventId,
        firstName,
        lastName,
        email,
        phoneNumber,
      },
    });
  }
}
