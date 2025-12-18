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

    async getAnalyticsInsights(userId: number) {
        const events = await this.prisma.event.findMany({
            where: { owner_id: userId },
            include: {
                EventSummary: true,
                Category: true,
            },
        });

        // 1. Summary Metrics
        let totalEvents = events.length;
        let totalRegistrations = 0;
        let totalCapacity = 0;
        let totalAttendees = 0;

        events.forEach((event) => {
            const registered = event.EventSummary?.total_registered || 0;
            const attendees = event.EventSummary?.attendees || 0;
            const capacity = event.max_participants || 0;

            totalRegistrations += registered;
            totalAttendees += attendees;
            if (capacity > 0) {
                totalCapacity += capacity;
            }
        });

        // Avoid division by zero
        const occupancyRate =
            totalCapacity > 0 ? (totalRegistrations / totalCapacity) * 100 : 0;
        const showUpRate =
            totalRegistrations > 0
                ? (totalAttendees / totalRegistrations) * 100
                : 0;

        // 2. Occupancy Trend (Last 6 Months)
        const now = new Date();
        const sixMonthsAgo = new Date(now);
        sixMonthsAgo.setMonth(now.getMonth() - 6);

        const recentEvents = events.filter(
            (e) => e.event_date >= sixMonthsAgo && e.event_date <= now,
        );

        const monthsMap = new Map<
            string,
            { totalReg: number; totalCap: number }
        >();
        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now);
            d.setMonth(now.getMonth() - i);
            const monthName = d.toLocaleString('default', { month: 'short' });
            monthsMap.set(monthName, { totalReg: 0, totalCap: 0 });
        }

        recentEvents.forEach((event) => {
            const monthName = event.event_date.toLocaleString('default', {
                month: 'short',
            });
            if (monthsMap.has(monthName)) {
                const data = monthsMap.get(monthName);
                if (data) {
                    data.totalReg += event.EventSummary?.total_registered || 0;
                    data.totalCap += event.max_participants || 0;
                }
            }
        });

        const occupancyTrend = Array.from(monthsMap.entries()).map(
            ([month, data]) => ({
                month,
                rate:
                    data.totalCap > 0
                        ? Math.round((data.totalReg / data.totalCap) * 100)
                        : 0,
            }),
        );

        // 3. Category Distribution
        const categoryMap = new Map<string, number>();
        events.forEach((event) => {
            const catName = event.Category.name;
            const count = event.EventSummary?.total_registered || 0;
            categoryMap.set(catName, (categoryMap.get(catName) || 0) + count);
        });

        const categoryDistribution = Array.from(categoryMap.entries()).map(
            ([label, count]) => ({
                label,
                count,
                percentage:
                    totalRegistrations > 0
                        ? Math.round((count / totalRegistrations) * 100)
                        : 0,
            }),
        );

        return {
            summary: {
                totalEvents,
                totalRegistrations,
                totalAttendees,
                occupancyRate: Math.round(occupancyRate),
                showUpRate: Math.round(showUpRate),
            },
            charts: {
                occupancyTrend,
                categoryDistribution,
            },
            recentActivity: await this.getRecentActivity(userId),
        };
    }

    private async getRecentActivity(userId: number) {
        // For now, let's return latest 5 events as "Recent Activity" context
        const recentEvents = await this.prisma.event.findMany({
            where: { owner_id: userId },
            orderBy: { created_at: 'desc' },
            take: 5,
            select: {
                event_id: true,
                title: true,
                status: true,
                created_at: true,
            },
        });
        // Mapping to a structure required by frontend.
        return recentEvents.map(e => ({
            id: e.event_id,
            action: `Event "${e.title}" is ${e.status}`,
            date: e.created_at,
        }));
    }
    async getRecentReviews(userId: number, limit: number = 3) {
        const reviews = await this.prisma.review.findMany({
            where: {
                Event: { owner_id: userId },
            },
            orderBy: { created_at: 'desc' },
            take: limit,
            include: {
                User: {
                    select: { full_name: true },
                },
                Event: {
                    select: { title: true },
                },
            },
        });

        return reviews.map((review) => ({
            reviewId: review.review_id,
            userName: review.User.full_name,
            rating: review.rating,
            comment: review.comment,
            eventName: review.Event.title,
            createdAt: review.created_at,
        }));
    }
}
