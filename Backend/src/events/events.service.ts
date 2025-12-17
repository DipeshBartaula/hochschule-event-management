import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ChatGroup_type,
  Event_status,
  Participation,
  Participation_status,
  Prisma,
} from '@prisma/client';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { OwnerEventsQueryDto } from './dto/owner-events-query.dto';
import { AdminEventsQueryDto } from './dto/admin-events-query.dto';
import { DisapproveEventDto } from './dto/disapprove-event.dto';
import { RequestChangesDto } from './dto/request-changes.dto';
import { EventSearchEngine, SearchOptions } from './events.search';
import { FileUploadService } from './file-upload.service';
import { CreateEventActivityDto } from './dto/create-event-activity.dto';
import { UpdateEventActivityDto } from './dto/update-event-activity.dto';
import * as crypto from 'crypto';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    private searchEngine: EventSearchEngine,
    private fileUploadService: FileUploadService,
  ) {}

  private static buildEventTime(time: string): Date {
    const normalized = time.length === 5 ? `${time}:00` : time;
    const date = new Date(`1970-01-01T${normalized}Z`);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid eventTime value');
    }

    return date;
  }

  private static buildEventDate(dateInput: string): Date {
    const date = new Date(dateInput);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid eventDate value');
    }

    return date;
  }

  findAll() {
    return this.prisma.event.findMany({
      where: { status: Event_status.Approved },
      include: {
        Category: true,
        User:{
          select: { user_id: true, full_name: true, email: true },
        }
      },
      orderBy: { created_at: 'desc' },
    });
  }

  findOne(eventId: number) {
    return this.prisma.event.findUnique({
      where: { event_id: eventId },
      include: {
        Category: true,
        User: {
          select: { user_id: true, full_name: true, email: true },
        },
        EventActivity: {
          orderBy: { start_time: 'asc' },
        },
      },
    });
  }

  async listOwnerEvents(ownerId: number, query: OwnerEventsQueryDto) {
    const {
      page = 1,
      pageSize = 10,
      search,
      status,
      eventId,
      categoryId,
    } = query;

    const where: Prisma.EventWhereInput = {
      owner_id: ownerId,
      ...(status ? { status } : {}),
      ...(eventId ? { event_id: eventId } : {}),
      ...(categoryId ? { category_id: categoryId } : {}),
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { Category: { name: { contains: search } } },
      ];
    }

    const skip = (page - 1) * pageSize;

    const [total, data] = await Promise.all([
      this.prisma.event.count({ where }),
      this.prisma.event.findMany({
        where,
        include: {
          Category: true,
          User: {
            select: { user_id: true, full_name: true, email: true },
          }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: pageSize,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    };
  }

  async createEvent(ownerId: number, dto: CreateEventDto, bannerPath: string) {
    // Validate category exists
    const categoryId = dto.eventCategory;
    const category = await this.prisma.category.findUnique({
      where: { category_id: categoryId },
    });

    if (!category) {
      throw new BadRequestException(
        `Category with ID ${categoryId} does not exist`,
      );
    }

    const eventDate = EventsService.buildEventDate(dto.eventDate);
    const eventStartTime = EventsService.buildEventTime(dto.eventStartTime);
    const eventEndTime = EventsService.buildEventTime(dto.eventEndTime);

    return this.prisma.event.create({
      data: {
        owner_id: ownerId,
        title: dto.eventTitle,
        description: dto.eventDescription,
        category_id: categoryId,
        latitude: dto.latitude ?? 0,
        longitude: dto.longitude ?? 0,
        location: dto.eventLocation,
        event_type: dto.eventType ?? 'In-person',
        event_date: eventDate,
        event_start_time: eventStartTime,
        event_end_time: eventEndTime,
        event_banner: bannerPath,
        pets_allowed: dto.petsAllowed,
        special_arrangements: dto.specialArrangements ?? null,
        max_participants: dto.maxParticipants ?? null,
        price: dto.price ?? null,
        status: Event_status.Pending,
      } as unknown as Prisma.EventCreateInput,
    });
  }

  private async ensureOwnerEvent(ownerId: number, eventId: number) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.owner_id !== ownerId) {
      throw new ForbiddenException('You can only manage your own events');
    }

    return event;
  }

  async updateEvent(
    ownerId: number,
    eventId: number,
    dto: UpdateEventDto,
    bannerPath?: string,
  ) {
    const event = await this.ensureOwnerEvent(ownerId, eventId);

    const data: Prisma.EventUpdateInput = {};
    const changedFields: string[] = [];
    let shouldSetPending = false;

    const isDisapproved = event.status === Event_status.Disapproved;
    const markChange = (field: string) => {
      changedFields.push(field);
      if (!isDisapproved) {
        shouldSetPending = true;
      }
    };

    if (dto.eventTitle !== undefined && dto.eventTitle !== event.title) {
      data.title = dto.eventTitle;
      markChange('eventTitle');
    }

    if (
      dto.eventDescription !== undefined &&
      dto.eventDescription !== event.description
    ) {
      data.description = dto.eventDescription;
      markChange('eventDescription');
    }

    if (
      dto.eventCategory !== undefined &&
      dto.eventCategory !== event.category_id
    ) {
      const category = await this.prisma.category.findUnique({
        where: { category_id: dto.eventCategory },
      });

      if (!category) {
        throw new BadRequestException(
          `Category with ID ${dto.eventCategory} does not exist`,
        );
      }

      data.Category = {
        connect: { category_id: dto.eventCategory },
      };
      markChange('eventCategory');
    }

    if (dto.eventDate !== undefined) {
      const newDate = EventsService.buildEventDate(dto.eventDate);
      const currentDate = new Date(event.event_date);
      if (newDate.toISOString().substring(0, 10) !== currentDate.toISOString().substring(0, 10)) {
        data.event_date = newDate;
        markChange('eventDate');
      }
    }

    if (dto.eventStartTime !== undefined) {
      const newStart = EventsService.buildEventTime(dto.eventStartTime);
      if (
        newStart.toISOString().substring(11, 19) !==
        (event as any).event_start_time.toISOString().substring(11, 19)
      ) {
        (data as any).event_start_time = newStart;
        markChange('eventStartTime');
      }
    }

    if (dto.eventEndTime !== undefined) {
      const newEnd = EventsService.buildEventTime(dto.eventEndTime);
      if (
        newEnd.toISOString().substring(11, 19) !==
        (event as any).event_end_time.toISOString().substring(11, 19)
      ) {
        (data as any).event_end_time = newEnd;
        markChange('eventEndTime');
      }
    }

    if (bannerPath !== undefined) {
      if (event.event_banner) {
        await this.fileUploadService.deleteEventBanner(event.event_banner);
      }
      (data as any).event_banner = bannerPath;
      markChange('eventBanner');
    }

    if (
      dto.petsAllowed !== undefined &&
      dto.petsAllowed !== event.pets_allowed
    ) {
      (data as any).pets_allowed = dto.petsAllowed;
      markChange('petsAllowed');
    }

    if (
      dto.specialArrangements !== undefined &&
      dto.specialArrangements !== event.special_arrangements
    ) {
      (data as any).special_arrangements = dto.specialArrangements;
      markChange('specialArrangements');
    }

    if (
      dto.eventLocation !== undefined &&
      dto.eventLocation !== event.location
    ) {
      (data as any).location = dto.eventLocation;
      markChange('eventLocation');
    }

    if (
      dto.maxParticipants !== undefined &&
      dto.maxParticipants !== event.max_participants
    ) {
      (data as any).max_participants = dto.maxParticipants;
      markChange('maxParticipants');
    }

    if (
      dto.price !== undefined &&
      dto.price !== Number(event.price ?? 0)
    ) {
      (data as any).price = dto.price;
      markChange('price');
    }

    if (dto.latitude !== undefined && dto.latitude !== event.latitude) {
      (data as any).latitude = dto.latitude;
      markChange('latitude');
    }
    if (dto.longitude !== undefined && dto.longitude !== event.longitude) {
      (data as any).longitude = dto.longitude;
      markChange('longitude');
    }
    if (dto.eventType !== undefined && dto.eventType !== event.event_type) {
      (data as any).event_type = dto.eventType;
      markChange('eventType');
    }

    if (changedFields.length === 0) {
      return {
        ...event,
        notice: 'No fields were changed in this update.',
      };
    }

    if (isDisapproved) {
      data.status = Event_status.Pending;
      data.disapproval_reason = null;
      (data as any).owner_change_fields = changedFields;
    } else {
      if (shouldSetPending) {
        data.status = Event_status.Pending;
      }
      (data as any).owner_change_fields = Prisma.JsonNull;
    }

    return this.prisma.event.update({
      where: { event_id: eventId },
      data,
    });
  }

  async deleteEvent(ownerId: number, eventId: number) {
    const event = await this.ensureOwnerEvent(ownerId, eventId);

    // Delete banner file
    if (event.event_banner) {
      await this.fileUploadService.deleteEventBanner(event.event_banner);
    }

    await this.prisma.event.delete({
      where: { event_id: eventId },
    });

    return { success: true };
  }

  async resubmitEvent(ownerId: number, eventId: number) {
    const event = await this.ensureOwnerEvent(ownerId, eventId);

    if (event.status !== Event_status.Disapproved) {
      throw new BadRequestException(
        'Only disapproved events can be resubmitted for approval',
      );
    }

    return this.prisma.event.update({
      where: { event_id: eventId },
      data: {
        status: Event_status.Pending,
        disapproval_reason: null,
        owner_change_fields: Prisma.JsonNull,
      } as any,
    });
  }

  async listAdminEvents(query: AdminEventsQueryDto) {
    const { page = 1, pageSize = 10, status = Event_status.Pending } = query;
    const skip = (page - 1) * pageSize;

    const where: Prisma.EventWhereInput = {
      status: status,
    };

    const [total, data] = await Promise.all([
      this.prisma.event.count({ where }),
      this.prisma.event.findMany({
        where,
        include: {
          User: {
            select: {
              user_id: true,
              full_name: true,
              email: true,
            },
          },
          Category: true,
        },
        orderBy: { created_at: 'asc' },
        skip,
        take: pageSize,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
        status,
      },
    };
  }

  // Keep the old method for backward compatibility
  async listPendingEvents(query: AdminEventsQueryDto) {
    return this.listAdminEvents({ ...query, status: Event_status.Pending });
  }

  async approveEvent(eventId: number) {
    const existing = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!existing) {
      throw new NotFoundException('Event not found');
    }

    if (existing.status !== Event_status.Pending) {
      throw new BadRequestException('Only pending events can be approved');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedEvent = await tx.event.update({
        where: { event_id: eventId },
        data: {
          status: Event_status.Approved,
          disapproval_reason: null,
          owner_change_fields: Prisma.JsonNull,
        } as any,
      });

      const existingChatGroup = await tx.chatGroup.findUnique({
        where: { event_id: eventId },
      });

      if (!existingChatGroup) {
        const chatGroup = await tx.chatGroup.create({
          data: {
            event_id: eventId,
            type: 'Event',
          },
        });

        await tx.chatGroupMember.create({
          data: {
            chat_group_id: chatGroup.chat_group_id,
            user_id: existing.owner_id,
          },
        });
      }

      return updatedEvent;
    });
  }

  async disapproveEvent(eventId: number, dto: DisapproveEventDto) {
    const existing = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!existing) {
      throw new NotFoundException('Event not found');
    }

    if (existing.status !== Event_status.Pending) {
      throw new BadRequestException('Only pending events can be disapproved');
    }

    return this.prisma.event.update({
      where: { event_id: eventId },
      data: {
        status: Event_status.Disapproved,
        disapproval_reason: dto.reason,
        owner_change_fields: Prisma.JsonNull,
      } as any,
    });
  }

  async requestChanges(eventId: number, dto: RequestChangesDto) {
    const existing = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!existing) {
      throw new NotFoundException('Event not found');
    }

    if (existing.status !== Event_status.Pending) {
      throw new BadRequestException(
        'Only pending events can have changes requested',
      );
    }

    return this.prisma.event.update({
      where: { event_id: eventId },
      data: {
        status: Event_status.Pending,
        disapproval_reason: dto.reason,
        owner_change_fields: Prisma.JsonNull,
      } as any,
    });
  }

  searchByTitle(options: SearchOptions) {
    return this.searchEngine.searchByTitle(options);
  }

  async joinevent(user_id: number, event_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({
        where: { event_id },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      const user = await tx.user.findUnique({
        where: { user_id },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const existingParticipation = await tx.participation.findFirst({
        where: {
          user_id: user_id,
          event_id: event_id,
        },
      });

      if (existingParticipation) {
        throw new BadRequestException('User already joined this event');
      }

      const participation = await tx.participation.create({
        data: {
          user_id: user_id,
          event_id: event_id,
        },
      });

      const qrToken = `QR-CODE-${participation.participation_id}`;

      await tx.participation.update({
        where: { participation_id: participation.participation_id },
        data: { qr_check_in_token: qrToken },
      });

      const chat_group = await tx.chatGroup.findFirst({
        where: {
          event_id: event_id,
          type: ChatGroup_type.Event,
        },
      });

      console.log('chat_group:', chat_group, 'with event_id:', event_id);

      if (!chat_group) {
        throw new NotFoundException('Chat group for event not found');
      }

      await tx.chatGroupMember.create({
        data: {
          user_id: user_id,
          chat_group_id: chat_group.chat_group_id,
        },
      });

      return { qrToken };
    });
  }

  isValidTime(
    event_date: Date,
    event_start_time: Date,
    event_end_time: Date,
  ): Boolean {
    const eventDate = new Date(event_date);
    const eventStartTime = new Date(event_start_time);
    const eventEndTime = new Date(event_end_time);

    const eventStartDateTime = new Date(eventDate);
    eventStartDateTime.setUTCHours(eventStartTime.getUTCHours());
    eventStartDateTime.setUTCMinutes(eventStartTime.getUTCMinutes());
    eventStartDateTime.setUTCSeconds(eventStartTime.getUTCSeconds());

    const eventEndDateTime = new Date(eventDate);
    eventEndDateTime.setUTCHours(eventEndTime.getUTCHours());
    eventEndDateTime.setUTCMinutes(eventEndTime.getUTCMinutes());
    eventEndDateTime.setUTCSeconds(eventEndTime.getUTCSeconds());

    const now = new Date();
    const fourHoursMs = 4 * 60 * 60 * 1000;
    const windowStart = new Date(eventStartDateTime.getTime() - fourHoursMs);
    const windowEnd = new Date(eventEndDateTime.getTime() + fourHoursMs);


    console.log('Now:', now);
    console.log('Window Start:', windowStart);
    console.log('Window End:', windowEnd);
    return now >= windowStart && now <= windowEnd;
  }

  async validateQRCode(qrToken: string) {
    const participation = await this.prisma.participation.findUnique({
      where: { qr_check_in_token: qrToken },
      include: {
        User: {
          select: {
            full_name: true,
            email: true,
          },
        },
        Event: {
          select: {
            title: true,
            event_date: true,
            event_start_time: true,
            event_end_time: true,
            status: true,
          },
        },
      },
    });

    if (!participation) {
      throw new NotFoundException('Invalid QR Token');
    }

    if (participation.Event.status === Event_status.Ended) {
      throw new BadRequestException('Event has already ended');
    }

    if (
      participation.status === Participation_status.Attended ||
      participation.status === Participation_status.Left
    ) {
      throw new NotFoundException('Invalid QR Token');
    }

    if (
      this.isValidTime(
        participation.Event.event_date,
        participation.Event.event_start_time,
        participation.Event.event_end_time,
      ) === false
    ) {
      throw new BadRequestException(
        'Ticket is valid only 4 hours before the event starts and until 4 hours after it ends',
      );
    }

    await this.prisma.participation.update({
      where: { participation_id: participation.participation_id },
      data: {
        status: Participation_status.Attended,
      },
    });

    return {
      user: participation.User,
      event: participation.Event,
      checkInTime: new Date(),
    };
  }

  async getEventDetails(eventId: number) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
      include: {
        User: {
          select: {
            full_name: true,
            user_id: true,
          },
        },
        Category: {
          select: { name: true, category_id: true },
        },
        EventSummary: {
          select: { total_registered: true },
        },
        Review: {
          select: {
            rating: true,
          },
        },
        EventActivity: {
          orderBy: { start_time: 'asc' },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Calculate average rating
    const ratings = event.Review.map((r) => r.rating);
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
        : 0;

    return {
      eventId: event.event_id,
      eventTitle: event.title,
      eventDescription: event.description,
      picture: event.event_banner
        ? `/event-banner/${event.event_banner.replace('event-banner/', '')}`
        : '',
      eventCategory: event.Category.name,
      categoryId: event.Category.category_id,
      eventOrganizerName: event.User.full_name,
      eventOrganizerRatings: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      eventDate: event.event_date,
      eventStartTime: event.event_start_time,
      eventEndTime: event.event_end_time,
      petsAllowed: event.pets_allowed,
      specialArrangements: event.special_arrangements || '',
      eventLocation: event.location,
      maxParticipants: event.max_participants,
      price: event.price ? Number(event.price) : null,
      registeredCount: event.EventSummary?.total_registered || 0,
      coordinates: [event.latitude, event.longitude],
      activities: event.EventActivity.map((activity) => ({
        activityId: activity.activity_id,
        title: activity.title,
        startTime: activity.start_time,
        endTime: activity.end_time,
        description: activity.description,
        speaker: activity.speaker,
      })),
    };
  }

  private static compareTime(time1: Date, time2: Date): number {
    const t1 = time1.getHours() * 60 + time1.getMinutes();
    const t2 = time2.getHours() * 60 + time2.getMinutes();
    return t1 - t2;
  }

  private static formatTime(time: Date): string {
    return time.toTimeString().substring(0, 5);
  }

  private async validateActivityTimes(
    eventId: number,
    startTime: Date,
    endTime: Date,
    excludeActivityId?: number,
  ) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (EventsService.compareTime(startTime, endTime) >= 0) {
      throw new BadRequestException(
        'Activity start time must be before end time',
      );
    }

    const eventStartCompare = EventsService.compareTime(
      (event as any).event_start_time,
      startTime,
    );
    const eventEndCompare = EventsService.compareTime(
      endTime,
      (event as any).event_end_time,
    );

    if (eventStartCompare > 0) {
      throw new BadRequestException(
        `Activity start time (${EventsService.formatTime(startTime)}) must be within event time range (${EventsService.formatTime((event as any).event_start_time)} - ${EventsService.formatTime((event as any).event_end_time)})`,
      );
    }

    if (eventEndCompare > 0) {
      throw new BadRequestException(
        `Activity end time (${EventsService.formatTime(endTime)}) must be within event time range (${EventsService.formatTime((event as any).event_start_time)} - ${EventsService.formatTime((event as any).event_end_time)})`,
      );
    }

    const existingActivities = await this.prisma.eventActivity.findMany({
      where: {
        event_id: eventId,
        ...(excludeActivityId
          ? { activity_id: { not: excludeActivityId } }
          : {}),
      },
      orderBy: { start_time: 'asc' },
    });

    for (const existing of existingActivities) {
      // Two activities overlap if:
      // 1. New start is between existing start and end (exclusive of end)
      // 2. New end is between existing start and end (exclusive of start)
      // 3. New activity completely contains existing activity
      // 4. Existing activity completely contains new activity
      const newStartInExisting =
        EventsService.compareTime(existing.start_time, startTime) <= 0 &&
        EventsService.compareTime(startTime, existing.end_time) < 0;

      const newEndInExisting =
        EventsService.compareTime(existing.start_time, endTime) < 0 &&
        EventsService.compareTime(endTime, existing.end_time) <= 0;

      const newContainsExisting =
        EventsService.compareTime(startTime, existing.start_time) <= 0 &&
        EventsService.compareTime(existing.end_time, endTime) <= 0;

      const existingContainsNew =
        EventsService.compareTime(existing.start_time, startTime) <= 0 &&
        EventsService.compareTime(endTime, existing.end_time) <= 0;

      if (
        newStartInExisting ||
        newEndInExisting ||
        newContainsExisting ||
        existingContainsNew
      ) {
        throw new BadRequestException(
          `Activity time (${EventsService.formatTime(startTime)} - ${EventsService.formatTime(endTime)}) overlaps with existing activity "${existing.title}" (${EventsService.formatTime(existing.start_time)} - ${EventsService.formatTime(existing.end_time)})`,
        );
      }
    }

    // Ensure chronological order: activities must be in order (no activity should start before previous ends)
    let insertAfter = -1;
    for (let i = 0; i < existingActivities.length; i++) {
      const existing = existingActivities[i];
      const compareStart = EventsService.compareTime(
        startTime,
        existing.start_time,
      );

      if (compareStart < 0) {
        const newEndBeforeExisting = EventsService.compareTime(
          endTime,
          existing.start_time,
        );
        if (newEndBeforeExisting > 0) {
          throw new BadRequestException(
            `Activity end time (${EventsService.formatTime(endTime)}) must be before the next activity "${existing.title}" starts (${EventsService.formatTime(existing.start_time)})`,
          );
        }
        break;
      } else {
        const newStartAfterExisting = EventsService.compareTime(
          existing.end_time,
          startTime,
        );
        if (newStartAfterExisting > 0) {
          throw new BadRequestException(
            `Activity start time (${EventsService.formatTime(startTime)}) must be after the previous activity "${existing.title}" ends (${EventsService.formatTime(existing.end_time)})`,
          );
        }
        insertAfter = i;
      }
    }
  }

  async getEventActivities(eventId: number) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.prisma.eventActivity.findMany({
      where: { event_id: eventId },
      orderBy: { start_time: 'asc' },
    });
  }

  async createEventActivity(
    ownerId: number,
    eventId: number,
    dto: CreateEventActivityDto,
  ) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.owner_id !== ownerId) {
      throw new ForbiddenException(
        'You can only manage activities for your own events',
      );
    }

    const startTime = EventsService.buildEventTime(dto.startTime);
    const endTime = EventsService.buildEventTime(dto.endTime);

    await this.validateActivityTimes(eventId, startTime, endTime);

    return this.prisma.eventActivity.create({
      data: {
        event_id: eventId,
        title: dto.title,
        start_time: startTime,
        end_time: endTime,
        description: dto.description ?? null,
        speaker: dto.speaker ?? null,
      },
    });
  }

  async updateEventActivity(
    ownerId: number,
    eventId: number,
    activityId: number,
    dto: UpdateEventActivityDto,
  ) {
    const activity = await this.prisma.eventActivity.findUnique({
      where: { activity_id: activityId },
      include: { Event: true },
    });

    if (!activity) {
      throw new NotFoundException('Event activity not found');
    }

    if (activity.event_id !== eventId) {
      throw new BadRequestException(
        'Activity does not belong to the specified event',
      );
    }

    if (activity.Event.owner_id !== ownerId) {
      throw new ForbiddenException(
        'You can only manage activities for your own events',
      );
    }

    const newStartTime = dto.startTime
      ? EventsService.buildEventTime(dto.startTime)
      : activity.start_time;
    const newEndTime = dto.endTime
      ? EventsService.buildEventTime(dto.endTime)
      : activity.end_time;

    if (dto.startTime || dto.endTime) {
      await this.validateActivityTimes(
        eventId,
        newStartTime,
        newEndTime,
        activityId,
      );
    }

    const data: Prisma.EventActivityUpdateInput = {};

    if (dto.title !== undefined) data.title = dto.title;
    if (dto.startTime !== undefined) {
      (data as any).start_time = newStartTime;
    }
    if (dto.endTime !== undefined) {
      (data as any).end_time = newEndTime;
    }
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.speaker !== undefined) data.speaker = dto.speaker;

    return this.prisma.eventActivity.update({
      where: { activity_id: activityId },
      data,
    });
  }

  async deleteEventActivity(
    ownerId: number,
    eventId: number,
    activityId: number,
  ) {
    const activity = await this.prisma.eventActivity.findUnique({
      where: { activity_id: activityId },
      include: { Event: true },
    });

    if (!activity) {
      throw new NotFoundException('Event activity not found');
    }

    if (activity.event_id !== eventId) {
      throw new BadRequestException(
        'Activity does not belong to the specified event',
      );
    }

    if (activity.Event.owner_id !== ownerId) {
      throw new ForbiddenException(
        'You can only manage activities for your own events',
      );
    }

    await this.prisma.eventActivity.delete({
      where: { activity_id: activityId },
    });

    return { success: true };
  }
}
