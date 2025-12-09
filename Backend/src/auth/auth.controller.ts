import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SigninDto } from './dto/signin.dto';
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

  @Post('signin')
  async signin(@Body() signinDto: SigninDto) {
    await this.authService.validateUserExits(signinDto.email);
    return await this.authService.signin(signinDto);
    // return this.authService.login(user);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current profile for authenticated user' })
  async me(@Req() req: Request) {
    return this.authService.profile((req.user as SafeUser).user_id);
  }

  @Get('admin')
  @ApiBearerAuth()
  adminArea(@Req() req: Request) {
    return {
      message: 'Admin-only endpoint accessed successfully.',
      user: req.user,
    };
  }

  @Get('event-owner')
  @ApiBearerAuth()
  eventOwnerArea(@Req() req: Request) {
    return {
      message: 'Event owner endpoint accessed successfully.',
      user: req.user,
    };
  }

  @Get('participant')
  @ApiBearerAuth()
  participantArea(@Req() req: Request) {
    return {
      message: 'Participant endpoint accessed successfully.',
      user: req.user,
    };
  }
}
