import { Body, Controller, Get, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { EventsService } from './events.service';
import {JoinEventDto} from './dto/join-event.dto';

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

  @Post('join')
  async joinevent(@Body() joinEventDto: JoinEventDto) {
    try {
      const result = await this.eventsService.joinevent(
        joinEventDto.user_id,
        joinEventDto.event_id,
      );
      return {
        success: true,
        message: 'Successfully joined the event',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      }
    }
  }
}
