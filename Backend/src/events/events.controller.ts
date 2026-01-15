import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  StreamableFile,
  Header,
  ParseIntPipe,
  Patch,
  Req,
  UploadedFile,
  UseInterceptors,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { EventsService } from './events.service';
import { FileUploadService } from './file-upload.service';
import { JoinEventDto } from './dto/join-event.dto';
import { AiService } from './ai.service';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';
import { OwnerEventsQueryDto } from './dto/owner-events-query.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { AdminEventsQueryDto } from './dto/admin-events-query.dto';
import { DisapproveEventDto } from './dto/disapprove-event.dto';
import { RequestChangesDto } from './dto/request-changes.dto';
import { CreateEventActivityDto } from './dto/create-event-activity.dto';
import { UpdateEventActivityDto } from './dto/update-event-activity.dto';
import { SearchFilterQueryDto } from './dto/search-filter-query.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiConsumes,
  ApiBody,
  ApiProduces,
} from '@nestjs/swagger';
import { Public, Roles } from '../auth/roles.decorator';
import { User_role } from '@prisma/client';
import type { Response } from 'express';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly aiService: AiService,
    private readonly fileUploadService: FileUploadService,
  ) { }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List all approved events (public endpoint)' })
  findAll() {
    return this.eventsService.findAll();
  }

  @Get('search')
  @Public()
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

  @Get('search-and-filter')
  @Public()
  @ApiOperation({
    summary: 'Search and filter events with combined criteria',
    description: 'Supports text search (q), category, date range, location, event type, and pagination'
  })
  searchAndFilter(@Query() query: SearchFilterQueryDto) {
    return this.eventsService.searchAndFilter(query);
  }

  @Post('generate-banner')
  @Public()
  @ApiProduces('image/jpeg')
  async generateBanner(
    @Body() body: { eventName: string; category: string; description: string },
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const imageBuffer = await this.aiService.generateEventBanner(
      body.eventName,
      body.category,
      body.description,
    );

    // Only set the content-type after we successfully generated the image.
    // This prevents "Content-Type doesn't match Reply body" warnings when an exception occurs.
    res.setHeader('Content-Type', 'image/jpeg');

    return new StreamableFile(imageBuffer);
  }

  @Get('owner')
  @Roles(User_role.EventOwner)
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
  @Roles(User_role.EventOwner)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: create new event (status pending)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        banner: {
          type: 'string',
          format: 'binary',
          description: 'Event banner image file (JPEG, PNG, WebP, max 5MB)',
        },
        eventTitle: { type: 'string', example: 'Tech Summit 2024' },
        eventDescription: { type: 'string', example: 'The biggest tech conference of the year.' },
        eventCategory: { type: 'number', example: 1 },
        eventDate: { type: 'string', example: '2025-01-20' },
        eventStartTime: { type: 'string', example: '09:00' },
        eventEndTime: { type: 'string', example: '17:00' },
        specialArrangements: { type: 'string', example: 'Wheelchair accessible, Pets Allowed, ...' },
        eventLocation: { type: 'string', example: 'Berlin, Germany' },
        maxParticipants: { type: 'number', example: 100 },
        price: { type: 'number', example: 25.50 },
        latitude: { type: 'number', example: 52.5200 },
        longitude: { type: 'number', example: 13.4050 },
        eventType: { type: 'string', example: 'Conference' },
      },
      required: ['banner', 'eventTitle', 'eventDescription', 'eventCategory', 'eventDate', 'eventStartTime', 'eventEndTime', 'petsAllowed', 'eventLocation'],
    },
  })
  @UseInterceptors(FileInterceptor('banner'))
  async createEvent(
    @Req() req: Request & { user?: SafeUser },
    @Body() dto: CreateEventDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const bannerPath = await this.fileUploadService.saveEventBanner(file);
    return this.eventsService.createEvent(req.user!.user_id, dto, bannerPath);
  }

  @Patch('owner/:eventId')
  @Roles(User_role.EventOwner)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: update existing event' })
  @ApiParam({ name: 'eventId', type: Number })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        banner: {
          type: 'string',
          format: 'binary',
          description: 'Event banner image file (optional, JPEG, PNG, WebP, max 5MB)',
        },
        eventTitle: { type: 'string', example: 'Updated Event Title' },
        eventDescription: { type: 'string', example: 'Updated description' },
        eventCategory: { type: 'number', example: 1 },
        eventDate: { type: 'string', example: '2025-02-01' },
        eventStartTime: { type: 'string', example: '09:00' },
        eventEndTime: { type: 'string', example: '17:00' },
        petsAllowed: { type: 'boolean', example: false },
        specialArrangements: { type: 'string', example: 'Wheelchair accessible' },
        eventLocation: { type: 'string', example: 'Berlin, Germany' },
        maxParticipants: { type: 'number', example: 100 },
        price: { type: 'number', example: 25.50 },
      },
    },
  })
  @UseInterceptors(FileInterceptor('banner'))
  async updateEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: UpdateEventDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const bannerPath = file
      ? await this.fileUploadService.saveEventBanner(file)
      : undefined;
    return this.eventsService.updateEvent(
      req.user!.user_id,
      eventId,
      dto,
      bannerPath,
    );
  }

  @Patch('owner/:eventId/resubmit')
  @Roles(User_role.EventOwner)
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
  @Roles(User_role.EventOwner)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: delete one of their events' })
  @ApiParam({ name: 'eventId', type: Number })
  deleteEvent(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
  ) {
    return this.eventsService.deleteEvent(req.user!.user_id, eventId);
  }

  @Get('admin')
  @Roles(User_role.Admin)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Admin: list events by status (pending/approved/disapproved/ended/cancelled)',
    description: 'Defaults to pending events if no status is provided'
  })
  listAdminEvents(@Query() query: AdminEventsQueryDto) {
    return this.eventsService.listAdminEvents(query);
  }

  @Patch('admin/:eventId/approve')
  @Roles(User_role.Admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: approve a pending event' })
  @ApiParam({ name: 'eventId', type: Number })
  approve(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.approveEvent(eventId);
  }

  @Patch('admin/:eventId/disapprove')
  @Roles(User_role.Admin)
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

  @Patch('admin/:eventId/request-changes')
  @Roles(User_role.Admin)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Admin: request changes to a pending event with feedback',
    description: 'Marks the event as disapproved with feedback for the event owner to address',
  })
  @ApiParam({ name: 'eventId', type: Number })
  requestChanges(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: RequestChangesDto,
  ) {
    return this.eventsService.requestChanges(eventId, dto);
  }
  @Get('details/:eventId')
  @ApiOperation({ summary: 'Get complete event details by ID' })
  @ApiParam({ name: 'eventId', type: Number })
  getDetails(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.getEventDetails(eventId);
  }

  // EventActivity endpoints (must come before :eventId route)

  @Get(':eventId/activities')
  @Public()
  @ApiOperation({ summary: 'Get all activities for an event (public)' })
  @ApiParam({ name: 'eventId', type: Number })
  getEventActivities(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.getEventActivities(eventId);
  }

  @Post(':eventId/activities')
  @Roles(User_role.EventOwner)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: create a new activity for their event' })
  @ApiParam({ name: 'eventId', type: Number })
  createEventActivity(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: CreateEventActivityDto,
  ) {
    return this.eventsService.createEventActivity(
      req.user!.user_id,
      eventId,
      dto,
    );
  }

  @Patch(':eventId/activities/:activityId')
  @Roles(User_role.EventOwner)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: update an activity for their event' })
  @ApiParam({ name: 'eventId', type: Number })
  @ApiParam({ name: 'activityId', type: Number })
  updateEventActivity(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
    @Param('activityId', ParseIntPipe) activityId: number,
    @Body() dto: UpdateEventActivityDto,
  ) {
    return this.eventsService.updateEventActivity(
      req.user!.user_id,
      eventId,
      activityId,
      dto,
    );
  }

  @Delete(':eventId/activities/:activityId')
  @Roles(User_role.EventOwner)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Event owner: delete an activity from their event' })
  @ApiParam({ name: 'eventId', type: Number })
  @ApiParam({ name: 'activityId', type: Number })
  deleteEventActivity(
    @Req() req: Request & { user?: SafeUser },
    @Param('eventId', ParseIntPipe) eventId: number,
    @Param('activityId', ParseIntPipe) activityId: number,
  ) {
    return this.eventsService.deleteEventActivity(
      req.user!.user_id,
      eventId,
      activityId,
    );
  }

  @Get(':eventId')
  @Public()
  @ApiOperation({ summary: 'Get single event details by ID' })
  @ApiParam({ name: 'eventId', type: Number })
  findOne(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.eventsService.findOne(eventId);
  }

  @Post('join')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Event Participant: join new event (status registered)',
  })
  async joinevent(
    @Req() req: Request & { user?: SafeUser },
    @Body() joinEventDto: JoinEventDto,
  ) {
    if (!req.user || !req.user.user_id) {
      throw new UnauthorizedException('Authentication required');
    }
    return this.eventsService.joinevent(
      req.user.user_id,
      joinEventDto.event_id,
    );
  }

  @Post('validate-qr')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Validate QR code for event check-in' })
  async validateQRCode(@Body() body: { qrToken: string }) {
    return this.eventsService.validateQRCode(body.qrToken);
  }
}
