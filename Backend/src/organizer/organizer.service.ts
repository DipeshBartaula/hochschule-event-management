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
                    status: true,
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

    async getDashboardStats(userId: number) {
        const now = new Date();
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 30);
        const sixtyDaysAgo = new Date(now);
        sixtyDaysAgo.setDate(now.getDate() - 60);

        // Helper to get counts for a specific period
        const getStatsForPeriod = async (start: Date, end: Date) => {
            const [events, attendees, ratings] = await Promise.all([
                this.prisma.event.count({
                    where: {
                        owner_id: userId,
                        created_at: {
                            gte: start,
                            lte: end,
                        },
                    },
                }),
                this.prisma.participation.count({
                    where: {
                        status: 'Attended',
                        Event: {
                            owner_id: userId,
                        },
                        timestamp: {
                            gte: start,
                            lte: end,
                        },
                    },
                }),
                this.prisma.review.aggregate({
                    where: {
                        Event: {
                            owner_id: userId,
                        },
                        created_at: {
                            gte: start,
                            lte: end,
                        },
                    },
                    _avg: {
                        rating: true,
                    },
                }),
            ]);

            return {
                events,
                attendees,
                averageRating: ratings._avg.rating || 0,
            };
        };

        // 1. All-time Totals
        const [totalEvents, totalAttendees, ratingAgg] = await Promise.all([
            this.prisma.event.count({ where: { owner_id: userId } }),
            this.prisma.participation.count({
                where: {
                    status: 'Attended',
                    Event: { owner_id: userId },
                },
            }),
            this.prisma.review.aggregate({
                where: { Event: { owner_id: userId } },
                _avg: { rating: true },
            }),
        ]);

        const currentAllTimeAvgRating = ratingAgg._avg.rating || 0;

        // 2. Trends (Last 30 days vs Previous 30 days)
        const currentPeriod = await getStatsForPeriod(thirtyDaysAgo, now);
        const prevPeriod = await getStatsForPeriod(sixtyDaysAgo, thirtyDaysAgo);

        const calculateTrend = (current: number, previous: number) => {
            if (previous === 0) {
                return current > 0 ? '+100%' : '0%'; // Or handled as pure increase
            }
            const percent = ((current - previous) / previous) * 100;
            return (percent > 0 ? '+' : '') + percent.toFixed(0) + '%';
        };

        const calculateRatingTrend = (current: number, previous: number) => {
            const diff = current - previous;
            return (diff > 0 ? '+' : '') + diff.toFixed(1);
        };

        return {
            totalEvents,
            totalAttendees,
            averageRating: Number(currentAllTimeAvgRating).toFixed(1),
            trends: {
                events: calculateTrend(currentPeriod.events, prevPeriod.events),
                attendees: calculateTrend(currentPeriod.attendees, prevPeriod.attendees),
                rating: calculateRatingTrend(Number(currentPeriod.averageRating), Number(prevPeriod.averageRating)),
            },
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
            status: event.status === 'Disapproved' ? 'Rejected' : event.status,
            registeredCount: event.EventSummary?.total_registered || 0,
        }));
    }

    async getTopEvents(userId: number, limit: number) {
        const events = await this.prisma.event.findMany({
            where: {
                owner_id: userId,
                status: {
                    in: [Event_status.Approved, Event_status.Ended],
                },
            },
            include: {
                EventSummary: {
                    select: {
                        attendees: true,
                        total_registered: true,
                    },
                },
            },
            orderBy: {
                EventSummary: {
                    attendees: 'desc',
                },
            },
            take: limit,
        });

        return {
            events: events.map((event) => ({
                event_id: event.event_id,
                title: event.title,
                thumbnail: event.event_banner,
                registeredCount: event.EventSummary?.total_registered || 0,
                attendees: event.EventSummary?.attendees || 0,
                status: event.status,
            })),
        };
    }
}
