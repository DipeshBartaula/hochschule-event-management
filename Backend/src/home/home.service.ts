import { Injectable } from "@nestjs/common";
import { EventMedia_media_type } from "@prisma/client";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class HomeService{
    constructor(private prisma: PrismaService) {}

    async getBannerEvents() {
        const events = await this.prisma.event.findMany({
            where: {status: 'Approved'},
            take: 5,
            orderBy: { created_at: 'desc'},
            include: {
                EventMedia: {
                    where: {media_type:{in: ['Image','Poster']}},
                    take: 1,
                }
            } 
        })

        return events.map(e => ({
            eventId: e.event_id,
            eventName: e.title,
            eventThumbnail: e.EventMedia[0]?.file_path ?? null,
            shortDescription: e.description?.substring(0,120) ?? '',
            eventDate: e.event_date,
            eventTime: e.event_time,
        }));
    }

    async getCategories() {
        const categories = await this.prisma.category.findMany({
            orderBy: { name: 'asc'},
        })

        return categories.map(c => ({
            categoryId: c.category_id,
            categoryName: c.name,
        }))
    }

    async getUpcomingEvents() {
        const today = new Date();

        const events = await this.prisma.event.findMany({
            where: {
                status: 'Approved',
                event_date: { gte: today},
            },
            orderBy: { event_date: 'asc'},
            include: {
                User: true,
                EventMedia: {
                    where: { media_type: { in: ['Image', 'Poster']}},
                    take: 1,
                }
            },
            take: 20,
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
    }


}