import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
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
import { LoyaltyService } from '../loyalty/loyalty.service';
import * as crypto from 'crypto';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    private searchEngine: EventSearchEngine,
    private fileUploadService: FileUploadService,
    @Inject(forwardRef(() => LoyaltyService))
    private loyaltyService: LoyaltyService,
  ) { }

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
        User: {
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
      hasDisapprovalReason,
      upcoming,
    } = query;

    const where: Prisma.EventWhereInput = {
      owner_id: ownerId,
      ...(status ? { status } : {}),
      ...(eventId ? { event_id: eventId } : {}),
      ...(categoryId ? { category_id: categoryId } : {}),
      ...(upcoming ? { event_date: { gte: new Date() } } : {}),
    };

    if (status == "Pending") {
      // Filter by disapproval_reason presence if specified
      if (hasDisapprovalReason !== undefined) {
        if (hasDisapprovalReason === true) {
          // Only events WITH disapproval_reason (changes requested)
          where.disapproval_reason = { not: null };
        } else {
          // Only events WITHOUT disapproval_reason (pending review)
          where.disapproval_reason = null;
        }
      } else {
        where.disapproval_reason = null;
      }
    }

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
        location_details: dto.locationDetails ?? null,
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

    // Prevent editing ended events
    if (event.status === Event_status.Ended || (event.status as string) === 'Ended') {
      throw new BadRequestException('Cannot edit an event that has already ended');
    }

    const data: Prisma.EventUpdateInput = {};

    // If event is Disapproved, any update will resubmit it for approval
    const isDisapproved = event.status === Event_status.Disapproved;
    if (isDisapproved) {
      data.status = Event_status.Pending;
      data.disapproval_reason = null; // Clear disapproval reason when resubmitting
    }

    const changedFields: string[] = [];
    const changedFieldDiffs: Record<
      string,
      { previous: unknown; current: unknown }
    > = {};
    let shouldSetPending = false;

    const isChangesRequested =
      event.status === Event_status.Pending && event.disapproval_reason !== null;
    const markChange = (field: string) => {
      changedFields.push(field);
      if (!isDisapproved) {
        shouldSetPending = true;
      }
    };

    const markDiff = (field: string, previous: unknown, current: unknown) => {
      changedFieldDiffs[field] = { previous, current };
      markChange(field);
    };

    if (dto.eventTitle !== undefined && dto.eventTitle !== event.title) {
      data.title = dto.eventTitle;
      markDiff('eventTitle', event.title, dto.eventTitle);
    }

    if (
      dto.eventDescription !== undefined &&
      dto.eventDescription !== event.description
    ) {
      data.description = dto.eventDescription;
      markDiff('eventDescription', event.description, dto.eventDescription);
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
      markDiff('eventCategory', event.category_id, dto.eventCategory);
    }

    if (dto.eventDate !== undefined) {
      const newDate = EventsService.buildEventDate(dto.eventDate);
      const currentDate = new Date(event.event_date);
      if (newDate.toISOString().substring(0, 10) !== currentDate.toISOString().substring(0, 10)) {
        data.event_date = newDate;
        markDiff(
          'eventDate',
          currentDate.toISOString().substring(0, 10),
          newDate.toISOString().substring(0, 10),
        );
      }
    }

    if (dto.eventStartTime !== undefined) {
      const newStart = EventsService.buildEventTime(dto.eventStartTime);
      if (
        newStart.toISOString().substring(11, 19) !==
        (event as any).event_start_time.toISOString().substring(11, 19)
      ) {
        (data as any).event_start_time = newStart;
        markDiff(
          'eventStartTime',
          (event as any).event_start_time.toISOString().substring(11, 19),
          newStart.toISOString().substring(11, 19),
        );
      }
    }

    if (dto.eventEndTime !== undefined) {
      const newEnd = EventsService.buildEventTime(dto.eventEndTime);
      if (
        newEnd.toISOString().substring(11, 19) !==
        (event as any).event_end_time.toISOString().substring(11, 19)
      ) {
        (data as any).event_end_time = newEnd;
        markDiff(
          'eventEndTime',
          (event as any).event_end_time.toISOString().substring(11, 19),
          newEnd.toISOString().substring(11, 19),
        );
      }
    }

    if (bannerPath !== undefined) {
      if (event.event_banner) {
        await this.fileUploadService.deleteEventBanner(event.event_banner);
      }
      (data as any).event_banner = bannerPath;
      markDiff('eventBanner', event.event_banner, bannerPath);
    }

    if (
      dto.petsAllowed !== undefined &&
      dto.petsAllowed !== event.pets_allowed
    ) {
      (data as any).pets_allowed = dto.petsAllowed;
      markDiff('petsAllowed', event.pets_allowed, dto.petsAllowed);
    }

    if (
      dto.specialArrangements !== undefined &&
      dto.specialArrangements !== event.special_arrangements
    ) {
      // Normalize empty string to null for storage, but keep original in diff for tracking
      const normalizedValue = dto.specialArrangements === '' ? null : dto.specialArrangements;
      (data as any).special_arrangements = normalizedValue;
      markDiff('specialArrangements', event.special_arrangements, dto.specialArrangements);
    }

    if (
      dto.eventLocation !== undefined &&
      dto.eventLocation !== event.location
    ) {
      (data as any).location = dto.eventLocation;
      markDiff('eventLocation', event.location, dto.eventLocation);
    }

    if (
      dto.locationDetails !== undefined &&
      dto.locationDetails !== event.location_details
    ) {
      // Normalize empty string to null for storage, but keep original in diff for tracking
      const normalizedValue = dto.locationDetails === '' ? null : dto.locationDetails;
      (data as any).location_details = normalizedValue;
      markDiff('locationDetails', event.location_details, dto.locationDetails);
    }

    if (
      dto.maxParticipants !== undefined &&
      dto.maxParticipants !== event.max_participants
    ) {
      (data as any).max_participants = dto.maxParticipants;
      markDiff('maxParticipants', event.max_participants, dto.maxParticipants);
    }

    if (
      dto.price !== undefined &&
      dto.price !== Number(event.price ?? 0)
    ) {
      (data as any).price = dto.price;
      markDiff('price', event.price ? Number(event.price) : null, dto.price);
    }

    if (dto.latitude !== undefined && dto.latitude !== event.latitude) {
      (data as any).latitude = dto.latitude;
      markDiff('latitude', event.latitude, dto.latitude);
    }
    if (dto.longitude !== undefined && dto.longitude !== event.longitude) {
      (data as any).longitude = dto.longitude;
      markDiff('longitude', event.longitude, dto.longitude);
    }
    if (dto.eventType !== undefined && dto.eventType !== event.event_type) {
      (data as any).event_type = dto.eventType;
      markDiff('eventType', event.event_type, dto.eventType);
    }

    if (changedFields.length === 0) {
      return {
        ...event,
        notice: 'No fields were changed in this update.',
      };
    }

    if (isDisapproved || isChangesRequested) {
      data.status = Event_status.Pending;
      data.disapproval_reason = null;
      const existingOwnerChange: any = (event as any).owner_change_fields;
      const existingActivityChanges =
        existingOwnerChange &&
          !Array.isArray(existingOwnerChange) &&
          Array.isArray(existingOwnerChange.activityChanges)
          ? existingOwnerChange.activityChanges
          : undefined;
      (data as any).owner_change_fields = {
        fields: changedFields,
        diffs: changedFieldDiffs,
        ...(existingActivityChanges
          ? { activityChanges: existingActivityChanges }
          : {}),
      };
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

    // Prevent deleting ended events
    if (event.status === Event_status.Ended || (event.status as string) === 'Ended') {
      throw new BadRequestException('Cannot delete an event that has already ended');
    }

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
        // Mark explicit "no changes" resubmission so admin UI can show a clear message.
        owner_change_fields: [],
      } as any,
    });
  }

  async listAdminEvents(query: AdminEventsQueryDto) {
    const { page = 1, pageSize = 10, status = Event_status.Pending, hasDisapprovalReason } = query;
    const skip = (page - 1) * pageSize;

    console.log('listAdminEvents query:', { page, pageSize, status, hasDisapprovalReason, type: typeof hasDisapprovalReason });

    const where: Prisma.EventWhereInput = {
      status: status,
    };

    // Filter by disapproval_reason presence if specified
    if (hasDisapprovalReason !== undefined) {
      if (hasDisapprovalReason === true) {
        // Only events WITH disapproval_reason (changes requested)
        where.disapproval_reason = { not: null };
        console.log('Filtering for events WITH disapproval_reason');
      } else {
        // Only events WITHOUT disapproval_reason (pending review)
        where.disapproval_reason = null;
        console.log('Filtering for events WITHOUT disapproval_reason');
      }
    }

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
        hasDisapprovalReason,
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
        // Keep the "pending review" queue while organizer addresses feedback with disapproval_reason
        status: Event_status.Pending,
        disapproval_reason: dto.reason,
        owner_change_fields: Prisma.JsonNull,
      } as any,
    });
  }

  searchByTitle(options: SearchOptions) {
    return this.searchEngine.searchByTitle(options);
  }

  async searchAndFilter(query: {
    q?: string;
    category?: string;
    dateStart?: string;
    dateEnd?: string;
    location?: string;
    eventType?: string;
    priceMin?: number;
    priceMax?: number;
    isFree?: boolean;
    isSponsored?: boolean;
    hasAvailableSpots?: boolean;
    hasSpecialArrangements?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const {
      q,
      category,
      dateStart,
      dateEnd,
      location,
      eventType,
      priceMin,
      priceMax,
      isFree,
      isSponsored,
      hasAvailableSpots,
      hasSpecialArrangements,
      limit = 20,
      offset = 0,
    } = query;

    // Build Prisma where clause for filters
    const where: Prisma.EventWhereInput = {
      status: Event_status.Approved,
    };

    if (isSponsored) {
      where.is_sponsored = true;
    }

    // Category filter
    if (category) {
      where.Category = { name: category };
    }

    // Date range filter
    if (dateStart && dateEnd) {
      where.event_date = {
        gte: new Date(dateStart),
        lte: new Date(dateEnd),
      };
    } else if (dateStart) {
      where.event_date = { gte: new Date(dateStart) };
    } else if (dateEnd) {
      where.event_date = { lte: new Date(dateEnd) };
    }

    // Location filter (case-insensitive partial match)
    if (location) {
      where.location = { contains: location };
    }

    // Event type filter
    if (eventType && eventType !== 'All') {
      where.event_type = eventType;
    }

    // Price filters
    if (isFree) {
      where.OR = [
        { price: null },
        { price: 0 },
      ];
    } else {
      if (priceMin !== undefined || priceMax !== undefined) {
        where.price = {};
        if (priceMin !== undefined) {
          where.price.gte = priceMin;
        }
        if (priceMax !== undefined) {
          where.price.lte = priceMax;
        }
      }
    }

    // Special arrangements filter
    if (hasSpecialArrangements) {
      where.special_arrangements = { not: null };
    }

    // Text search - if provided, use search engine then filter by IDs
    if (q) {
      const searchResults = await this.searchEngine.searchByTitle({ query: q });
      const eventIds = searchResults.events?.map((r) => r.event_id) || [];

      if (eventIds.length > 0) {
        where.event_id = { in: eventIds };
      } else {
        // No search results, return empty
        return { events: [], total: 0, limit, offset, hasMore: false };
      }
    }

    // Execute query with pagination
    let [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        include: {
          Category: true,
          User: {
            select: { user_id: true, full_name: true, email: true },
          },
          Participation: hasAvailableSpots ? {
            where: { status: { in: ['Registered', 'Attended'] } },
            select: { participation_id: true },
          } : false,
        },
        skip: offset,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.event.count({ where }),
    ]);

    // Post-query filter for available spots
    if (hasAvailableSpots) {
      events = events.filter((event: any) => {
        if (!event.max_participants) return true; // No limit = always available
        const registeredCount = event.Participation?.length || 0;
        return registeredCount < event.max_participants;
      });
      // Remove Participation from response
      events = events.map(({ Participation, ...event }: any) => event);
    }

    return {
      events,
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    };
  }


  async joinevent(user_id: number, event_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({
        where: { event_id },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      // Check if event status prevents joining
      const statusStr = event.status as string;
      if (event.status === Event_status.Ended || statusStr === 'Ongoing') {
        throw new BadRequestException(
          `Cannot join event. Event status is: ${event.status}`,
        );
      }

      // Check if event has already ended based on date and time
      const now = new Date();
      const eventDate = new Date(event.event_date);
      const eventEndTime = new Date(event.event_end_time);

      // Combine event date with end time
      const eventEndDateTime = new Date(eventDate);
      eventEndDateTime.setUTCHours(eventEndTime.getUTCHours());
      eventEndDateTime.setUTCMinutes(eventEndTime.getUTCMinutes());
      eventEndDateTime.setUTCSeconds(eventEndTime.getUTCMinutes());

      if (now > eventEndDateTime) {
        throw new BadRequestException('Cannot join event. Event has already ended.');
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
            user_id: true,
          },
        },
        Event: {
          select: {
            event_id: true,
            title: true,
            event_date: true,
            event_start_time: true,
            event_end_time: true,
            status: true,
            is_sponsored: true,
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

    // Award loyalty points for attendance
    try {
      await this.loyaltyService.awardAttendancePoints(
        participation.User.user_id,
        participation.Event.event_id,
        participation.Event.title,
        participation.Event.is_sponsored,
      );
    } catch (error) {
      console.error('Failed to award attendance points:', error);
      // Don't fail check-in if loyalty fails
    }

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
      status: event.status,
      reviewsDisabledAt: (event as any).reviews_disabled_at,
      owner_id: event.owner_id,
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
    // Times are stored/constructed as UTC "time-only" values (1970-01-01T..Z),
    // so comparisons must use UTC getters to avoid timezone shifts.
    const t1 = time1.getUTCHours() * 60 + time1.getUTCMinutes();
    const t2 = time2.getUTCHours() * 60 + time2.getUTCMinutes();
    return t1 - t2;
  }

  private static formatTime(time: Date): string {
    const hh = String(time.getUTCHours()).padStart(2, '0');
    const mm = String(time.getUTCMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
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

    const created = await this.prisma.eventActivity.create({
      data: {
        event_id: eventId,
        title: dto.title,
        start_time: startTime,
        end_time: endTime,
        description: dto.description ?? null,
        speaker: dto.speaker ?? null,
      },
    });

    // Track activity changes for admin review when relevant
    const shouldTrack =
      event.status === Event_status.Disapproved ||
      event.disapproval_reason !== null ||
      (event as any).owner_change_fields !== null;
    if (shouldTrack) {
      const existing: any = (event as any).owner_change_fields;
      const payload: any =
        !existing
          ? {}
          : Array.isArray(existing)
            ? { fields: existing }
            : typeof existing === 'object'
              ? existing
              : {};
      const activityChanges = Array.isArray(payload.activityChanges)
        ? payload.activityChanges
        : [];
      // Replace any previous "create" entry for this activity to avoid duplicates on retries
      const deduped = activityChanges.filter(
        (c: any) => !(c?.type === 'create' && c?.activityId === created.activity_id),
      );
      activityChanges.push({
        type: 'create',
        activityId: created.activity_id,
        current: {
          title: created.title,
          startTime: created.start_time.toISOString().substring(11, 19),
          endTime: created.end_time.toISOString().substring(11, 19),
          description: created.description,
          speaker: created.speaker,
        },
      });
      payload.activityChanges = [...deduped, activityChanges[activityChanges.length - 1]];
      const shouldResubmit =
        event.status === Event_status.Disapproved || event.disapproval_reason !== null;
      await this.prisma.event.update({
        where: { event_id: eventId },
        data: {
          owner_change_fields: payload,
          ...(shouldResubmit
            ? { status: Event_status.Pending, disapproval_reason: null }
            : {}),
        } as any,
      });
    }

    return created;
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

    // Track which fields are actually being updated (provided in DTO)
    const fieldsBeingUpdated: Set<string> = new Set();

    if (dto.title !== undefined) {
      data.title = dto.title;
      fieldsBeingUpdated.add('title');
    }
    if (dto.startTime !== undefined) {
      (data as any).start_time = newStartTime;
      fieldsBeingUpdated.add('startTime');
    }
    if (dto.endTime !== undefined) {
      (data as any).end_time = newEndTime;
      fieldsBeingUpdated.add('endTime');
    }
    if (dto.description !== undefined) {
      // Normalize empty string to null for storage, but keep original in diff for tracking
      const normalizedDescription = dto.description === '' ? null : dto.description;
      data.description = normalizedDescription;
      fieldsBeingUpdated.add('description');
    }
    if (dto.speaker !== undefined) {
      // Normalize empty string to null for storage, but keep original in diff for tracking
      const normalizedSpeaker = dto.speaker === '' ? null : dto.speaker;
      data.speaker = normalizedSpeaker;
      fieldsBeingUpdated.add('speaker');
    }

    // Build before object only for fields that are being updated
    const before: any = {};
    if (fieldsBeingUpdated.has('title')) {
      before.title = activity.title;
    }
    if (fieldsBeingUpdated.has('startTime')) {
      before.startTime = activity.start_time.toISOString().substring(11, 19);
    }
    if (fieldsBeingUpdated.has('endTime')) {
      before.endTime = activity.end_time.toISOString().substring(11, 19);
    }
    if (fieldsBeingUpdated.has('description')) {
      before.description = activity.description;
    }
    if (fieldsBeingUpdated.has('speaker')) {
      before.speaker = activity.speaker;
    }

    const updated = await this.prisma.eventActivity.update({
      where: { activity_id: activityId },
      data,
    });

    const shouldTrack =
      activity.Event.status === Event_status.Disapproved ||
      activity.Event.disapproval_reason !== null ||
      (activity.Event as any).owner_change_fields !== null;
    if (shouldTrack && fieldsBeingUpdated.size > 0) {
      // Build after object only for fields that were being updated
      const after: any = {};
      if (fieldsBeingUpdated.has('title')) {
        after.title = updated.title;
      }
      if (fieldsBeingUpdated.has('startTime')) {
        after.startTime = updated.start_time.toISOString().substring(11, 19);
      }
      if (fieldsBeingUpdated.has('endTime')) {
        after.endTime = updated.end_time.toISOString().substring(11, 19);
      }
      if (fieldsBeingUpdated.has('description')) {
        after.description = updated.description;
      }
      if (fieldsBeingUpdated.has('speaker')) {
        after.speaker = updated.speaker;
      }

      // Only compare fields that were actually provided in the DTO
      const diffs: any = {};
      for (const fieldName of fieldsBeingUpdated) {
        const beforeValue = before[fieldName];
        // Use the original DTO value for current (not the normalized DB value) to track deletions properly
        let currentValue;
        if (fieldName === 'description') {
          currentValue = dto.description !== undefined ? (dto.description === '' ? '' : dto.description) : after[fieldName];
        } else if (fieldName === 'speaker') {
          currentValue = dto.speaker !== undefined ? (dto.speaker === '' ? '' : dto.speaker) : after[fieldName];
        } else {
          currentValue = after[fieldName];
        }
        // Normalize null/undefined for comparison, but keep empty strings
        const beforeNormalized = beforeValue === null || beforeValue === undefined ? null : String(beforeValue);
        const afterNormalized = currentValue === null || currentValue === undefined ? null : String(currentValue);

        if (beforeNormalized !== afterNormalized) {
          diffs[fieldName] = { previous: beforeValue, current: currentValue };
        }
      }

      // Debug logging - remove after fixing the issue
      console.log(`[updateEventActivity] Activity ${activityId} update tracking:`, {
        fieldsBeingUpdated: Array.from(fieldsBeingUpdated),
        before,
        after,
        diffs,
        diffsKeys: Object.keys(diffs)
      });

      // Don't record a notification if nothing actually changed
      if (Object.keys(diffs).length === 0) {
        console.log(`[updateEventActivity] No actual changes detected for activity ${activityId}`);
        return updated;
      }

      const existing: any = (activity.Event as any).owner_change_fields;
      const payload: any =
        !existing
          ? {}
          : Array.isArray(existing)
            ? { fields: existing }
            : typeof existing === 'object'
              ? existing
              : {};
      const activityChanges = Array.isArray(payload.activityChanges)
        ? payload.activityChanges
        : [];
      // Replace any previous "update" OR "create" entry for this activity
      // Once an activity is updated, we only care about the update (field-level changes), not the create (all fields)
      const deduped = activityChanges.filter(
        (c: any) => !(c?.activityId === updated.activity_id && (c?.type === 'update' || c?.type === 'create')),
      );
      const entry = {
        type: 'update',
        activityId: updated.activity_id,
        diffs,
      };
      payload.activityChanges = [...deduped, entry];

      // Debug logging - remove after fixing the issue
      console.log(`[updateEventActivity] Storing activity changes for activity ${updated.activity_id}:`, {
        entry,
        allActivityChanges: payload.activityChanges,
        dedupedCount: deduped.length,
        totalActivityChanges: payload.activityChanges.length
      });

      const shouldResubmit =
        activity.Event.status === Event_status.Disapproved ||
        activity.Event.disapproval_reason !== null;
      await this.prisma.event.update({
        where: { event_id: eventId },
        data: {
          owner_change_fields: payload,
          ...(shouldResubmit
            ? { status: Event_status.Pending, disapproval_reason: null }
            : {}),
        } as any,
      });

      console.log(`[updateEventActivity] Successfully saved activity changes for activity ${updated.activity_id}`);
    }

    return updated;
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

    const before = {
      title: activity.title,
      startTime: activity.start_time.toISOString().substring(11, 19),
      endTime: activity.end_time.toISOString().substring(11, 19),
      description: activity.description,
      speaker: activity.speaker,
    };

    await this.prisma.eventActivity.delete({
      where: { activity_id: activityId },
    });

    const shouldTrack =
      activity.Event.status === Event_status.Disapproved ||
      activity.Event.disapproval_reason !== null ||
      (activity.Event as any).owner_change_fields !== null;
    if (shouldTrack) {
      const existing: any = (activity.Event as any).owner_change_fields;
      const payload: any =
        !existing
          ? {}
          : Array.isArray(existing)
            ? { fields: existing }
            : typeof existing === 'object'
              ? existing
              : {};
      const activityChanges = Array.isArray(payload.activityChanges)
        ? payload.activityChanges
        : [];
      // Replace any previous "delete" entry for this activity to avoid duplicates on retries
      const deduped = activityChanges.filter(
        (c: any) => !(c?.type === 'delete' && c?.activityId === activity.activity_id),
      );
      const entry = {
        type: 'delete',
        activityId: activity.activity_id,
        previous: before,
      };
      payload.activityChanges = [...deduped, entry];
      const shouldResubmit =
        activity.Event.status === Event_status.Disapproved ||
        activity.Event.disapproval_reason !== null;
      await this.prisma.event.update({
        where: { event_id: eventId },
        data: {
          owner_change_fields: payload,
          ...(shouldResubmit
            ? { status: Event_status.Pending, disapproval_reason: null }
            : {}),
        } as any,
      });
    }

    return { success: true };
  }
}