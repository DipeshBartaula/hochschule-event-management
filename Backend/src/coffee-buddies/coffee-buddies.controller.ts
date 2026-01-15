import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
  Put,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiHeader,
} from '@nestjs/swagger';
import { CoffeeBuddiesService } from './coffee-buddies.service';
import { MatchingService } from './matching.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { SendRequestDto } from './dto/send-request.dto';
import { RespondRequestDto } from './dto/respond-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Request } from 'express';
import type { SafeUser } from '../users/users.service';

@ApiTags('Coffee Buddies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('coffee-buddies')
export class CoffeeBuddiesController {
  constructor(
    private readonly coffeeBuddiesService: CoffeeBuddiesService,
    private readonly matchingService: MatchingService,
  ) {}

  @Get('tags')
  @ApiOperation({ summary: 'Get all available tags' })
  @ApiResponse({ status: 200, description: 'Returns all tags' })
  async getTags() {
    return this.coffeeBuddiesService.getTags();
  }

  @Post('profile')
  @ApiOperation({ summary: 'Create Coffee Buddy profile' })
  @ApiResponse({ status: 200, description: 'Profile created successfully' })
  async createOrUpdateProfile(
    @Req() req: Request,
    @Body() dto: CreateProfileDto,
  ) {
    const userId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.createOrUpdateProfile(userId, dto);
  }

  @Get('profile')
  @ApiOperation({ summary: "Get user's Coffee Buddy profile" })
  @ApiResponse({ status: 200, description: 'Returns user profile' })
  @ApiResponse({ status: 404, description: 'Profile not found' })
  async getProfile(@Req() req: Request) {
    const userId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.getProfile(userId);
  }

  @Get('matches')
  @ApiOperation({ summary: 'Get matched users based on similarity' })
  @ApiResponse({ status: 200, description: 'Returns matched users' })
  async getMatches(@Req() req: Request) {
    const userId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.getMatches(userId);
  }

  @Post('request/:userId')
  @ApiOperation({ summary: 'Send connection request to another user' })
  @ApiResponse({ status: 201, description: 'Request sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async sendRequest(
    @Req() req: Request,
    @Param('userId', ParseIntPipe) receiverUserId: number,
    @Body() dto: SendRequestDto,
  ) {
    const senderId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.sendRequest(senderId, receiverUserId, dto);
  }

  @Put('request/:requestId')
  @ApiOperation({ summary: 'Accept or reject a connection request' })
  @ApiResponse({
    status: 200,
    description: 'Request responded to successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async respondToRequest(
    @Req() req: Request,
    @Param('requestId', ParseIntPipe) requestId: number,
    @Body() dto: RespondRequestDto,
  ) {
    const userId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.respondToRequest(userId, requestId, dto);
  }

  @Get('connections')
  @ApiOperation({ summary: 'Get all accepted connections' })
  @ApiResponse({ status: 200, description: 'Returns all connections' })
  async getConnections(@Req() req: Request) {
    const userId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.getConnections(userId);
  }

  @Get('requests')
  @ApiOperation({ summary: 'Get pending connection requests' })
  @ApiResponse({
    status: 200,
    description: 'Returns sent and received requests',
  })
  async getRequests(@Req() req: Request) {
    const userId = (req.user as SafeUser).user_id;
    return this.coffeeBuddiesService.getRequests(userId);
  }

  @Post('cron/run-recommendations')
  @ApiOperation({ summary: 'Trigger recommendations algorithm for all users' })
  @ApiHeader({
    name: 'x-cron-api-key',
    required: true,
    description: 'API key for cron authentication',
  })
  @ApiResponse({ status: 200, description: 'Recommendations processed' })
  @ApiResponse({ status: 401, description: 'Invalid API key' })
  async runRecommendations(@Headers('x-cron-api-key') apiKey: string) {
    const expectedKey = process.env.CRON_API_KEY;

    if (!expectedKey || apiKey !== expectedKey) {
      throw new UnauthorizedException('Invalid or missing cron API key');
    }

    return this.matchingService.runBatchRecommendations();
  }
}
