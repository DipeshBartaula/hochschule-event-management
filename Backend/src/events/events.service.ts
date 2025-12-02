import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.event.findMany();
  }

  findOne(eventId: number) {
    return this.prisma.event.findUnique({
      where: { event_id: eventId },
    });
  }
}
