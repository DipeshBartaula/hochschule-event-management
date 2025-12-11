import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Event_status,
  Prisma,
} from '@prisma/client';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { OwnerEventsQueryDto } from './dto/owner-events-query.dto';
import { AdminEventsQueryDto } from './dto/admin-events-query.dto';
import { DisapproveEventDto } from './dto/disapprove-event.dto';
import { RequestChangesDto } from './dto/request-changes.dto';
import { EventSearchEngine, SearchOptions } from './events.search';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    private searchEngine: EventSearchEngine,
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

  async createEvent(ownerId: number, dto: CreateEventDto) {
    // Validate category exists
    const category = await this.prisma.category.findUnique({
      where: { category_id: dto.categoryId },
    });

    if (!category) {
      throw new BadRequestException(
        `Category with ID ${dto.categoryId} does not exist`,
      );
    }

    const eventDate = EventsService.buildEventDate(dto.eventDate);
    const eventTime = EventsService.buildEventTime(dto.eventTime);

    return this.prisma.event.create({
      data: {
        owner_id: ownerId,
        title: dto.title,
        description: dto.description,
        category_id: dto.categoryId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        location: dto.location,
        event_type: dto.eventType,
        event_date: eventDate,
        event_time: eventTime,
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

  async updateEvent(ownerId: number, eventId: number, dto: UpdateEventDto) {
    const event = await this.ensureOwnerEvent(ownerId, eventId);

    const data: Prisma.EventUpdateInput = {};

    // If event is Disapproved, any update will resubmit it for approval
    const isDisapproved = event.status === Event_status.Disapproved;
    if (isDisapproved) {
      data.status = Event_status.Pending;
      data.disapproval_reason = null; // Clear disapproval reason when resubmitting
    }

    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.categoryId !== undefined) {
      // Validate category exists
      const category = await this.prisma.category.findUnique({
        where: { category_id: dto.categoryId },
      });

      if (!category) {
        throw new BadRequestException(
          `Category with ID ${dto.categoryId} does not exist`,
        );
      }

      data.Category = {
        connect: { category_id: dto.categoryId },
      };
      // Set to Pending if not already set by disapproved check
      if (!isDisapproved) {
        data.status = Event_status.Pending;
      }
    }
    if (dto.latitude !== undefined) {
      (data as any).latitude = dto.latitude;
    }
    if (dto.longitude !== undefined) {
      (data as any).longitude = dto.longitude;
    }
    if (dto.location !== undefined) {
      (data as any).location = dto.location;
    }
    if (dto.eventDate !== undefined) {
      data.event_date = EventsService.buildEventDate(dto.eventDate);
      // Set to Pending if not already set by disapproved check
      if (!isDisapproved) {
        data.status = Event_status.Pending;
      }
    }
    if (dto.eventTime !== undefined) {
      data.event_time = EventsService.buildEventTime(dto.eventTime);
      // Set to Pending if not already set by disapproved check
      if (!isDisapproved) {
        data.status = Event_status.Pending;
      }
    }

    return this.prisma.event.update({
      where: { event_id: eventId },
      data,
    });
  }

  async deleteEvent(ownerId: number, eventId: number) {
    await this.ensureOwnerEvent(ownerId, eventId);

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
      },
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

    return this.prisma.event.update({
      where: { event_id: eventId },
      data: {
        status: Event_status.Approved,
        disapproval_reason: null,
      },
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
      },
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
      throw new BadRequestException('Only pending events can have changes requested');
    }

    return this.prisma.event.update({
      where: { event_id: eventId },
      data: {
        status: Event_status.Pending,
        disapproval_reason: dto.reason,
      },
    });
  }

  searchByTitle(options: SearchOptions) {
    return this.searchEngine.searchByTitle(options);
  }

  async joinevent(user_id: number, event_id: number) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const event = await tx.event.findUnique({
          where: { event_id },
        });

        if (!event) {
          throw new Error('Event not found');
        }

        const user = await tx.user.findUnique({
          where: { user_id },
        });

        if (!user) {
          throw new Error('User not found');
        }

        const existingParticipation = await tx.participation.findFirst({
          where: {
            user_id: user_id,
            event_id: event_id,
          },
        });

        if (existingParticipation) {
          throw new Error('User already joined this event');
        }

        await tx.participation.create({
          data: {
            user_id: user_id,
            event_id: event_id,
          },
        });

        const chat_group = await tx.chatGroup.findFirst({
          where: {
            event_id: event_id,
            type: 'Event',
          },
        });

        if (!chat_group) {
          throw new Error('Chat group for event not found');
        }

        await tx.chatGroupMember.create({
          data: {
            user_id: user_id,
            chat_group_id: chat_group.chat_group_id,
          },
        });

        return { message: 'User joined event successfully' };
      });
    } catch (error) {
      throw new Error(error.message);
    }
  }

  async getEventDetails(eventId: number) {
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
      include: {
        User: {
          select: { full_name: true },
        },
        Category: {
          select: { name: true },
        },
        EventMedia: {
          where: { media_type: 'Image' },
          take: 1,
        },
        EventSummary: {
          select: { total_registered: true },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return {
      eventId: event.event_id,
      eventName: event.title,
      organizerName: event.User.full_name,
      eventDate: event.event_date,
      location: event.location,
      description: event.description,
      eventThumbnail: event.EventMedia[0]?.file_path || '',
      coordinates: [event.latitude, event.longitude],
      category: event.Category.name,
      registeredCount: event.EventSummary?.total_registered || 0,
    };
  }
}
