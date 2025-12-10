import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class FilterService {
    constructor(private prisma: PrismaService) { }

    async getFilterOptions() {
        try {
            const categories = await this.prisma.category.findMany({
                orderBy: { name: 'asc' },
            });

            const locations = await this.prisma.event.findMany({
                where: { location: { not: undefined } },
                select: { location: true },
                distinct: ['location']
            })

            return {
                categories: categories,
                locations: locations.map(l => l.location),
                eventTypes: ['Online', 'In-person']
            }
        } catch (error) {
            throw new InternalServerErrorException('Failed to load filter options');
        }
    }

    async getFilteredEvents(query) {
        try {
            const {
                categories,
                startDate,
                endDate,
                location,
                eventType,
            } = query;

            const categoryIds = categories ? categories.split(',').map(part => Number(part)) : undefined;

            const whereClause: any = {
                status: 'Approved',
            }

            if (categoryIds?.length > 0) {
                whereClause.category_id = { in: categoryIds };
            }

            if (startDate || endDate) {
                whereClause.event_date = {}
                if (startDate) whereClause.event_date.gte = new Date(startDate);
                if (endDate) whereClause.event_date.lte = new Date(endDate);
            }

            if (location) {
                whereClause.location = {
                    contains: location
                }
            }
            if (eventType) {
                whereClause.event_type = {
                    contains: eventType
                }
            }
            //console.log(whereClause);

            const events = await this.prisma.event.findMany({
                where: whereClause,
                orderBy: { event_date: 'asc' },
                include: {
                    User: true,
                    EventMedia: {
                        where: { media_type: { in: ['Image', 'Poster'] } },
                        take: 1,
                    }
                }
            })

            return events.map(e => ({
                eventId: e.event_id,
                eventName: e.title,
                eventThumbnail: e.EventMedia[0]?.file_path ?? null,
                eventDate: e.event_date,
                eventTime: e.event_time,
                location: e.location,
                organizerName: e.User.full_name,
            }))
        } catch (error) {
            throw new InternalServerErrorException('Failed to load filtered Events');
        }

    };
}