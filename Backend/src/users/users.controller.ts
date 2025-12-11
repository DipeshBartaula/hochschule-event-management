import { UsersService, SafeUser } from './users.service';
import type { Request } from 'express';
import { Controller, Get, Patch, Req, Param, Body, Query, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public, Roles } from '../auth/roles.decorator';
import { User_role } from '@prisma/client';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get()
  @Public()
  findAll() {
    return this.usersService.findAll();
  }

  @Get('my-events')
  @ApiBearerAuth()
  getMyEvents(
    @Req() req: Request,
    @Query('filter') filter: 'Upcoming' | 'Past',
    @Query('search') search?: string,
  ) {
    return this.usersService.getMyEvents((req.user as SafeUser).user_id, { filter, search });
  }

  @Get('chats')
  @ApiBearerAuth()
  getUserChats(@Req() req: Request) {
    return this.usersService.getUserChats((req.user as SafeUser).user_id);
  }

  @Get('chats/:eventId/messages')
  @ApiBearerAuth()
  getChatMessages(
    @Req() req: Request,
    @Param('eventId', ParseIntPipe) eventId: number,
  ) {
    return this.usersService.getChatMessages((req.user as SafeUser).user_id, eventId);
  }

  @Get('profile')
  @ApiBearerAuth()
  getProfile(@Req() req: Request) {
    return this.usersService.getProfile((req.user as SafeUser).user_id);
  }
  @Get('admin')
  @Roles(User_role.Admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Get users with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'role', required: false, type: String })
  findUsersForAdmin(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('role') role?: string,
  ) {
    return this.usersService.findUsersForAdmin({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10,
      search,
      status,
      role,
    });
  }

  @Patch('admin/:userId/status')
  @Roles(User_role.Admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Toggle user active/inactive status' })
  @ApiParam({ name: 'userId', type: Number })
  updateUserStatus(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() body: { verified_status: boolean },
  ) {
    return this.usersService.updateUserStatus(userId, body.verified_status);
  }

  @Get('admin/:userId/profile')
  @Roles(User_role.Admin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Get detailed user profile with stats and activity' })
  @ApiParam({ name: 'userId', type: Number })
  getUserProfile(@Param('userId', ParseIntPipe) userId: number) {
    return this.usersService.getUserProfile(userId);
  }
}
