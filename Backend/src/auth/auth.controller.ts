import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { User_role } from '@prisma/client';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Authenticate user using email & password' })
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    return this.authService.login(user);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current profile for authenticated user' })
  async me(@Req() req: Request) {
    return this.authService.profile((req.user as SafeUser).user_id);
  }

  @Get('admin')
  @Roles(User_role.Admin)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  adminArea(@Req() req: Request) {
    return {
      message: 'Admin-only endpoint accessed successfully.',
      user: req.user,
    };
  }

  @Get('event-owner')
  @Roles(User_role.EventOwner)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  eventOwnerArea(@Req() req: Request) {
    return {
      message: 'Event owner endpoint accessed successfully.',
      user: req.user,
    };
  }

  @Get('participant')
  @Roles(User_role.Participant)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  participantArea(@Req() req: Request) {
    return {
      message: 'Participant endpoint accessed successfully.',
      user: req.user,
    };
  }
}
