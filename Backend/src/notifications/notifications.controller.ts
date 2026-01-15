import {
  Controller,
  Get,
  Put,
  Param,
  Query,
  ParseIntPipe,
  ParseBoolPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user notifications' })
  @ApiResponse({ status: 200, description: 'Returns notifications' })
  async getNotifications(
    @Req() req: Request,
    @Query('unread', new ParseBoolPipe({ optional: true }))
    unreadOnly?: boolean,
  ) {
    const userId = (req.user as SafeUser).user_id;
    return this.notificationsService.getNotifications(
      userId,
      unreadOnly ?? false,
    );
  }

  @Get('count')
  @ApiOperation({ summary: 'Get unread notification count' })
  @ApiResponse({ status: 200, description: 'Returns unread count' })
  async getUnreadCount(@Req() req: Request) {
    const userId = (req.user as SafeUser).user_id;
    const count = await this.notificationsService.getUnreadCount(userId);
    return { count };
  }

  @Put(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  async markAsRead(
    @Req() req: Request,
    @Param('id', ParseIntPipe) notificationId: number,
  ) {
    const userId = (req.user as SafeUser).user_id;
    await this.notificationsService.markAsRead(userId, notificationId);
    return { success: true };
  }

  @Put('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  async markAllAsRead(@Req() req: Request) {
    const userId = (req.user as SafeUser).user_id;
    await this.notificationsService.markAllAsRead(userId);
    return { success: true };
  }
}
