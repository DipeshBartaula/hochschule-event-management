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
}
