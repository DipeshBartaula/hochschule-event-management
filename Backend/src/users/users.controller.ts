import { Controller, Get, Query, Req, Param, ParseIntPipe } from '@nestjs/common';
import { UsersService, SafeUser } from './users.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { Request } from 'express';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get()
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
}
