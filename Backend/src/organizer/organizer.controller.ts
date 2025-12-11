import { Controller, Get, Query, Req } from '@nestjs/common';
import { OrganizerService } from './organizer.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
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
