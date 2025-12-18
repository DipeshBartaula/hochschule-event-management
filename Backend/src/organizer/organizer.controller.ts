import { Controller, Get, Query, Req } from '@nestjs/common';
import { OrganizerService } from './organizer.service';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';

@ApiTags('Organizer')
@Controller('organizer')
export class OrganizerController {
    constructor(private readonly organizerService: OrganizerService) { }

    @Get('overview')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get organizer dashboard statistics' })
    getOverview(@Req() req: Request) {
        return this.organizerService.getOverview((req.user as SafeUser).user_id);
    }

    @Get('dashboard/stats')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get organizer dashboard overview statistics with trends' })
    getDashboardStats(@Req() req: Request) {
        return this.organizerService.getDashboardStats((req.user as SafeUser).user_id);
    }

    @Get('dashboard/top-events')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get top performing events by attendance' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    getTopEvents(@Req() req: Request, @Query('limit') limit?: number) {
        return this.organizerService.getTopEvents(
            (req.user as SafeUser).user_id,
            limit ? Number(limit) : 3,
        );
    }

    @Get('analytics/insights')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get organizer analytics insights (occupancy, show-up rates, trends)' })
    getAnalyticsInsights(@Req() req: Request) {
        return this.organizerService.getAnalyticsInsights((req.user as SafeUser).user_id);
    }

    @Get('dashboard/recent-reviews')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get recent reviews for organizer events' })
    getRecentReviews(@Req() req: Request) {
        return this.organizerService.getRecentReviews((req.user as SafeUser).user_id);
    }

    @Get('events')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'List events created by the organizer' })
    getMyEvents(
        @Req() req: Request,
        @Query('search') search?: string,
        @Query('status') status?: string,
    ) {
        return this.organizerService.getMyEvents((req.user as SafeUser).user_id, {
            search,
            status,
        });
    }
}
