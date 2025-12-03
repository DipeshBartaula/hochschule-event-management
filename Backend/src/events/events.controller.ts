import {
  Body,
  Controller,
  Delete,
  Get,
  Post, Body, Param, Query, StreamableFile, Header,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { User_role } from '@prisma/client';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';
import { OwnerEventsQueryDto } from './dto/owner-events-query.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { AdminEventsQueryDto } from './dto/admin-events-query.dto';
import { DisapproveEventDto } from './dto/disapprove-event.dto';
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

  @Get('owner')
  @Roles(User_role.EventOwner)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  listOwnerEvents(
    @Req() req: Request & { user?: SafeUser },
    @Query() query: OwnerEventsQueryDto,
  ) {
    return this.eventsService.listOwnerEvents(req.user!.user_id, query);
  }

  @Post('owner')
  @Roles(User_role.EventOwner)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  createEvent(
    @Req() req: Request & { user?: SafeUser },
    @Body() dto: CreateEventDto,
  ) {
    return this.eventsService.createEvent(req.user!.user_id, dto);
  }

  @Patch('owner/:eventId')
  @Roles(User_role.EventOwner)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  updateEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: UpdateEventDto,
  ) {
    return this.eventsService.updateEvent(req.user!.user_id, eventId, dto);
  }

  @Delete('owner/:eventId')
  @Roles(User_role.EventOwner)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  deleteEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
  ) {
    return this.eventsService.deleteEvent(req.user!.user_id, eventId);
  }

  @Get('admin/pending')
  @Roles(User_role.Admin)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  listPending(@Query() query: AdminEventsQueryDto) {
    return this.eventsService.listPendingEvents(query);
  }

  @Patch('admin/:eventId/approve')
  @Roles(User_role.Admin)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  approve(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.approveEvent(eventId);
  }

  @Patch('admin/:eventId/disapprove')
  @Roles(User_role.Admin)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  disapprove(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: DisapproveEventDto,
  ) {
    return this.eventsService.disapproveEvent(eventId, dto);
  }
}
