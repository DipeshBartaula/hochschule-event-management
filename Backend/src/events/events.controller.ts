import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post, Query,
  StreamableFile,
  Header,
  ParseIntPipe,
  Patch,
  Req,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { JoinEventDto } from './dto/join-event.dto';
import { AiService } from './ai.service';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';
import { OwnerEventsQueryDto } from './dto/owner-events-query.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { AdminEventsQueryDto } from './dto/admin-events-query.dto';
import { DisapproveEventDto } from './dto/disapprove-event.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly aiService: AiService,
  ) { }

  @Get()
  @ApiOperation({ summary: 'List all approved events (public endpoint)' })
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

  @Get('owner')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Event owner: list their events with pagination & filters',
  })
  listOwnerEvents(
    @Req() req: Request & { user?: SafeUser },
    @Query() query: OwnerEventsQueryDto,
  ) {
    return this.eventsService.listOwnerEvents(req.user!.user_id, query);
  }

  @Post('owner')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: create new event (status pending)' })
  createEvent(
    @Req() req: Request & { user?: SafeUser },
    @Body() dto: CreateEventDto,
  ) {
    return this.eventsService.createEvent(req.user!.user_id, dto);
  }

  @Patch('owner/:eventId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: update existing event' })
  @ApiParam({ name: 'eventId', type: Number })
  updateEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: UpdateEventDto,
  ) {
    return this.eventsService.updateEvent(req.user!.user_id, eventId, dto);
  }

  @Patch('owner/:eventId/resubmit')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Event owner: resubmit a disapproved event for admin approval (without changes)',
  })
  @ApiParam({ name: 'eventId', type: Number })
  resubmitEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
  ) {
    return this.eventsService.resubmitEvent(req.user!.user_id, eventId);
  }

  @Delete('owner/:eventId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: delete one of their events' })
  @ApiParam({ name: 'eventId', type: Number })
  deleteEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
  ) {
    return this.eventsService.deleteEvent(req.user!.user_id, eventId);
  }

  @Get('admin/pending')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: list pending events awaiting review' })
  listPending(@Query() query: AdminEventsQueryDto) {
    return this.eventsService.listPendingEvents(query);
  }

  @Patch('admin/:eventId/approve')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: approve a pending event' })
  @ApiParam({ name: 'eventId', type: Number })
  approve(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.approveEvent(eventId);
  }

  @Patch('admin/:eventId/disapprove')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Admin: disapprove a pending event with a reason',
  })
  @ApiParam({ name: 'eventId', type: Number })
  disapprove(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: DisapproveEventDto,
  ) {
    return this.eventsService.disapproveEvent(eventId, dto);
  }

  @Get('details/:eventId')
  @ApiOperation({ summary: 'Get complete event details by ID' })
  @ApiParam({ name: 'eventId', type: Number })
  getDetails(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.getEventDetails(eventId);
  }

  @Get(':eventId')
  @ApiOperation({ summary: 'Get single event details by ID' })
  @ApiParam({ name: 'eventId', type: Number })
  findOne(@Param('eventId', ParseIntPipe) eventId: number) {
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
