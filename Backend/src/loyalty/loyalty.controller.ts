import { Controller, Get, Req, Query } from '@nestjs/common';
import { LoyaltyService } from './loyalty.service';
import { SafeUser } from '../users/users.service';

@Controller('loyalty')
export class LoyaltyController {
  constructor(private loyaltyService: LoyaltyService) {}

  /**
   * Get current user's loyalty account summary
   * GET /loyalty/me
   */
  @Get('me')
  async getMyAccount(@Req() req: any) {
    const userId = (req.user as SafeUser).user_id;
    return this.loyaltyService.getAccountSummary(userId);
  }

  /**
   * Get current user's transaction history
   * GET /loyalty/me/transactions?limit=50
   */
  @Get('me/transactions')
  async getMyTransactions(
    @Req() req: any,
    @Query('limit') limit?: string,
  ) {
    const userId = (req.user as SafeUser).user_id;
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.loyaltyService.getTransactions(userId, limitNum);
  }

  /**
   * Get points configuration (how many points for each action)
   * GET /loyalty/config
   */
  @Get('config')
  getPointsConfig() {
    return this.loyaltyService.getPointsConfig();
  }
}
