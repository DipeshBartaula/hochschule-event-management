import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger';
import { SponsorshipService } from './sponsorship.service';
import { Roles } from '../auth/roles.decorator';
import { User_role } from '@prisma/client';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';

@ApiTags('Sponsorships')
@Controller('sponsorship')
export class SponsorshipController {
    constructor(private readonly sponsorshipService: SponsorshipService) { }

    @Post('request')
    @Roles(User_role.EventOwner)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Organizer: Request sponsorship for an event' })
    @ApiBody({ schema: { type: 'object', properties: { eventId: { type: 'number' }, reason: { type: 'string' } } } })
    async requestSponsorship(
        @Req() req: Request & { user?: SafeUser },
        @Body() body: { eventId: number; reason: string }
    ) {
        return this.sponsorshipService.requestSponsorship(req.user!.user_id, body.eventId, body.reason);
    }

    @Get('requests/pending')
    @Roles(User_role.Admin)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Admin: Get all pending sponsorship requests' })
    async getPendingRequests() {
        return this.sponsorshipService.getPendingRequests();
    }

    @Get('my-requests')
    @Roles(User_role.EventOwner)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Organizer: Get my sponsorship requests' })
    async getMySponsorshipRequests(@Req() req: Request & { user?: SafeUser }) {
        return this.sponsorshipService.getMySponsorshipRequests(req.user!.user_id);
    }

    @Patch(':eventId/approve')
    @Roles(User_role.Admin)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Admin: Approve a sponsorship request' })
    async approveSponsorship(@Param('eventId', ParseIntPipe) eventId: number) {
        return this.sponsorshipService.approveSponsorship(eventId);
    }

    @Patch(':eventId/reject')
    @Roles(User_role.Admin)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Admin: Reject a sponsorship request' })
    async rejectSponsorship(@Param('eventId', ParseIntPipe) eventId: number) {
        return this.sponsorshipService.rejectSponsorship(eventId);
    }
    @Get('history')
    @Roles(User_role.Admin)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Admin: Get sponsorship request history with pagination' })
    async getSponsorshipHistory(
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '5'
    ) {
        return this.sponsorshipService.getSponsorshipHistory(Number(page), Number(limit));
    }
    @Get('active')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all active sponsored events' })
    async getActiveSponsoredEvents() {
        return this.sponsorshipService.getActiveSponsoredEvents();
    }
}
