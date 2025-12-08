import { Controller, Get, HttpStatus, Body, Param, Post, Query, StreamableFile, Header } from '@nestjs/common';
import { EventsService } from './events.service';
import {JoinEventDto} from './dto/join-event.dto';
import { AiService } from './ai.service';

@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly aiService: AiService,
  ) {}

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

  @Post('generate-banner')
  @Header('Content-Type', 'image/jpeg')
  async generateBanner(
    @Body() body: { eventName: string; category: string; description: string },
  ): Promise<StreamableFile> {
    const imageBuffer = await this.aiService.generateEventBanner(
      body.eventName,
      body.category,
      body.description,
    );
    
    return new StreamableFile(imageBuffer);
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
