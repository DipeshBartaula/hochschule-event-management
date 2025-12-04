import { Controller, Get, Param, Query } from '@nestjs/common';
import { EventsService } from './events.service';

// prefix this route with events/
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  findAll() {
    return this.eventsService.findAll();
  }

  @Get('search')
  searchByTitle(
    @Query('q') query: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.eventsService.searchByTitle({
      query,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
  }

  @Get(':eventId')
  findOne(@Param('eventId') eventId: number) {
    return this.eventsService.findOne(eventId);
  }
}
