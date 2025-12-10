import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Event_status } from '@prisma/client';

@Injectable()
export class OrganizerService {
    constructor(private prisma: PrismaService) { }

    async getOverview(userId: number) {
        const now = new Date();

        const [totalEvents, upcomingEventsCount, recentActivity] = await Promise.all([
            this.prisma.event.count({
                where: { owner_id: userId },
            }),
            this.prisma.event.count({
                where: {
                    owner_id: userId,
                    event_date: { gte: now },
                },
            }),
            this.prisma.event.findMany({
                where: { owner_id: userId },
                orderBy: { created_at: 'desc' },
                take: 5,
                select: {
                    event_id: true,
                    title: true,
                    status: true, // Activity often relates to status changes or creation
                    created_at: true,
                },
            }),
        ]);

        return {
            totalEvents,
            upcomingEventsCount,
            recentActivity,
        };
    }

    async getMyEvents(
        userId: number,
        query: { search?: string; status?: string },
    ) {
        const { search, status } = query;

        const where: Prisma.EventWhereInput = {
            owner_id: userId,
        };

        if (search) {
            where.title = { contains: search };
        }

        if (status) {
            // Map string status to Enum if valid, otherwise ignore or exact match
            // Assuming status is one of 'Approved', 'Pending', 'Disapproved' (or 'Rejected' as requested mapping)
            // Adjusting 'Rejected' to 'Disapproved' as per strict Enum if needed, or keeping loose string for now if frontend sends 'Rejected' for Disapproved.
            // The enum is 'Disapproved', 'Pending', 'Approved'. Request asked for 'Rejected'. I'll treat 'Rejected' as 'Disapproved'.
            let mappedStatus: Event_status | undefined;
            if (status === 'Pending') mappedStatus = Event_status.Pending;
            if (status === 'Approved') mappedStatus = Event_status.Approved;
            if (status === 'Rejected' || status === 'Disapproved') mappedStatus = Event_status.Disapproved;

            if (mappedStatus) {
                where.status = mappedStatus;
            }
        }

        const events = await this.prisma.event.findMany({
            where,
            include: {
                EventSummary: {
                    select: { total_registered: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });

        return events.map((event) => ({
            eventId: event.event_id,
            eventName: event.title,
            status: event.status === 'Disapproved' ? 'Rejected' : event.status, // Map back to requested 'Rejected' if needed
            registeredCount: event.EventSummary?.total_registered || 0,
        }));
    }
}
