import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SigninDto } from './dto/signin.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { User_role } from '@prisma/client';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    return this.authService.login(user);
  }

  @Post('signin')
  async signin(@Body() signinDto: SigninDto) {
    await this.authService.validateUserExits(signinDto.email);
    return await this.authService.signin(signinDto);
    // return this.authService.login(user);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async me(@Req() req: Request) {
    return this.authService.profile((req.user as SafeUser).user_id);
  }

  @Get('admin')
  @Roles(User_role.Admin)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  adminArea(@Req() req: Request) {
    return {
      message: 'Admin-only endpoint accessed successfully.',
      user: req.user,
    };
  }

  @Get('event-owner')
  @Roles(User_role.EventOwner)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  eventOwnerArea(@Req() req: Request) {
    return {
      message: 'Event owner endpoint accessed successfully.',
      user: req.user,
    };
  }

  @Get('participant')
  @Roles(User_role.Participant)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  participantArea(@Req() req: Request) {
    return {
      message: 'Participant endpoint accessed successfully.',
      user: req.user,
    };
  }
}
