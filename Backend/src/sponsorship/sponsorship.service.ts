import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SponsorshipStatus } from '@prisma/client';

@Injectable()
export class SponsorshipService {
    constructor(private readonly prisma: PrismaService) { }

    async requestSponsorship(userId: number, eventId: number, reason: string) {
        const event = await this.prisma.event.findUnique({
            where: { event_id: eventId },
        });

        if (!event) {
            throw new Error('Event not found');
        }

        if (event.owner_id !== userId) {
            throw new Error('You can only request sponsorship for your own events');
        }

        if (event.sponsorship_status === SponsorshipStatus.APPROVED) {
            throw new Error('Event is already sponsored');
        }

        if (event.sponsorship_status === SponsorshipStatus.PENDING) {
            throw new Error('Sponsorship request is already pending');
        }

        return this.prisma.event.update({
            where: { event_id: eventId },
            data: {
                sponsorship_status: SponsorshipStatus.PENDING,
                sponsorship_reason: reason,
            },
        });
    }

    async getPendingRequests() {
        return this.prisma.event.findMany({
            where: {
                sponsorship_status: SponsorshipStatus.PENDING,
            },
            include: {
                User: {
                    select: {
                        full_name: true,
                        email: true,
                    },
                },
                Category: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    async getMySponsorshipRequests(userId: number) {
        return this.prisma.event.findMany({
            where: {
                owner_id: userId,
                sponsorship_status: {
                    not: SponsorshipStatus.NONE,
                },
            },
            include: {
                Category: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    async approveSponsorship(eventId: number) {
        const event = await this.prisma.event.findUnique({
            where: { event_id: eventId },
        });

        if (!event) {
            throw new Error('Event not found');
        }

        return this.prisma.event.update({
            where: { event_id: eventId },
            data: {
                sponsorship_status: SponsorshipStatus.APPROVED,
                is_sponsored: true,
            },
        });
    }

    async rejectSponsorship(eventId: number) {
        const event = await this.prisma.event.findUnique({
            where: { event_id: eventId },
        });

        if (!event) {
            throw new Error('Event not found');
        }

        return this.prisma.event.update({
            where: { event_id: eventId },
            data: {
                sponsorship_status: SponsorshipStatus.REJECTED,
                is_sponsored: false,
            },
        });
    }

    async getSponsorshipHistory(page: number = 1, limit: number = 5) {
        const skip = (page - 1) * limit;

        const [data, total] = await Promise.all([
            this.prisma.event.findMany({
                where: {
                    sponsorship_status: {
                        in: [SponsorshipStatus.APPROVED, SponsorshipStatus.REJECTED],
                    },
                },
                include: {
                    User: {
                        select: {
                            full_name: true,
                            email: true,
                        },
                    },
                    Category: true,
                },
                orderBy: {
                    created_at: 'desc',
                },
                skip,
                take: limit,
            }),
            this.prisma.event.count({
                where: {
                    sponsorship_status: {
                        in: [SponsorshipStatus.APPROVED, SponsorshipStatus.REJECTED],
                    },
                },
            }),
        ]);

        return {
            data,
            meta: {
                total,
                page,
                last_page: Math.ceil(total / limit),
            },
        };
    }

    async getActiveSponsoredEvents() {
        return this.prisma.event.findMany({
            where: {
                sponsorship_status: SponsorshipStatus.APPROVED,
            },
            include: {
                User: {
                    select: {
                        full_name: true,
                        email: true,
                    },
                },
                Category: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
}
