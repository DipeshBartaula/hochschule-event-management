import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoyaltyTier, LoyaltyTransactionType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

const POINTS_CONFIG = {
  WELCOME_BONUS: 50,
  ATTENDANCE: 100,
  SPONSORED_ATTENDANCE: 150,
  REVIEW: 50,
};

// Tier thresholds based on lifetime points
const TIER_THRESHOLDS = {
  Bronze: 0,
  Silver: 500,
  Gold: 2000,
  Platinum: 5000,
};

@Injectable()
export class LoyaltyService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
  ) {}

  async getOrCreateAccount(userId: number) {
    let account = await this.prisma.loyaltyAccount.findUnique({
      where: { user_id: userId },
    });

    if (!account) {
      account = await this.prisma.loyaltyAccount.create({
        data: {
          user_id: userId,
          total_points: 0,
          lifetime_points: 0,
          tier: LoyaltyTier.Bronze,
        },
      });
    }

    return account;
  }

 
  async getAccountSummary(userId: number) {
    const account = await this.getOrCreateAccount(userId);
    
    const currentTierIndex = Object.keys(TIER_THRESHOLDS).indexOf(account.tier);
    const tiers = Object.keys(TIER_THRESHOLDS) as LoyaltyTier[];
    const nextTier = tiers[currentTierIndex + 1];
    const pointsToNextTier = nextTier 
      ? TIER_THRESHOLDS[nextTier] - account.lifetime_points
      : 0;

    return {
      loyaltyId: account.loyalty_id,
      userId: account.user_id,
      totalPoints: account.total_points,
      lifetimePoints: account.lifetime_points,
      tier: account.tier,
      nextTier: nextTier || null,
      pointsToNextTier: Math.max(0, pointsToNextTier),
      createdAt: account.created_at,
    };
  }


  async getTransactions(userId: number, limit: number = 50) {
    const account = await this.getOrCreateAccount(userId);

    const transactions = await this.prisma.loyaltyTransaction.findMany({
      where: { loyalty_id: account.loyalty_id },
      orderBy: { created_at: 'desc' },
      take: limit,
    });

    return transactions.map(t => ({
      id: t.transaction_id,
      points: t.points,
      type: t.type,
      description: t.description,
      referenceId: t.reference_id,
      createdAt: t.created_at,
    }));
  }


  async addPoints(
    userId: number,
    points: number,
    type: LoyaltyTransactionType,
    description: string,
    referenceId?: number,
  ) {
    const account = await this.getOrCreateAccount(userId);
    const oldTier = account.tier;

    const [transaction, updatedAccount] = await this.prisma.$transaction([
      this.prisma.loyaltyTransaction.create({
        data: {
          loyalty_id: account.loyalty_id,
          points: points,
          type: type,
          description: description,
          reference_id: referenceId || null,
        },
      }),
      this.prisma.loyaltyAccount.update({
        where: { loyalty_id: account.loyalty_id },
        data: {
          total_points: { increment: points },
          lifetime_points: { increment: points },
        },
      }),
    ]);

    const newTier = this.calculateTier(updatedAccount.lifetime_points);
    if (newTier !== oldTier) {
      await this.prisma.loyaltyAccount.update({
        where: { loyalty_id: account.loyalty_id },
        data: { tier: newTier },
      });

      await this.notificationsService.createNotification(
        userId,
        'TIER_UPGRADE',
        `🎉 Congratulations! You've been upgraded to ${newTier} tier!`,
      );
    }

    await this.notificationsService.createNotification(
      userId,
      'POINTS_EARNED',
      `You earned ${points} loyalty points: ${description}`,
    );

    return {
      transaction: {
        id: transaction.transaction_id,
        points: transaction.points,
        type: transaction.type,
        description: transaction.description,
      },
      newBalance: updatedAccount.total_points + points,
      tier: newTier !== oldTier ? newTier : oldTier,
      tierUpgrade: newTier !== oldTier,
    };
  }


  async deductPoints(
    userId: number,
    points: number,
    description: string,
    referenceId?: number,
  ) {
    const account = await this.getOrCreateAccount(userId);

    if (account.total_points < points) {
      throw new BadRequestException('Insufficient points balance');
    }

    const [transaction, updatedAccount] = await this.prisma.$transaction([
      this.prisma.loyaltyTransaction.create({
        data: {
          loyalty_id: account.loyalty_id,
          points: -points, 
          type: LoyaltyTransactionType.Redemption,
          description: description,
          reference_id: referenceId || null,
        },
      }),
      this.prisma.loyaltyAccount.update({
        where: { loyalty_id: account.loyalty_id },
        data: {
          total_points: { decrement: points },
          // lifetime_points doesn't decrease
        },
      }),
    ]);

    return {
      transaction: {
        id: transaction.transaction_id,
        points: transaction.points,
        type: transaction.type,
        description: transaction.description,
      },
      newBalance: updatedAccount.total_points - points,
    };
  }


  private calculateTier(lifetimePoints: number): LoyaltyTier {
    if (lifetimePoints >= TIER_THRESHOLDS.Platinum) return LoyaltyTier.Platinum;
    if (lifetimePoints >= TIER_THRESHOLDS.Gold) return LoyaltyTier.Gold;
    if (lifetimePoints >= TIER_THRESHOLDS.Silver) return LoyaltyTier.Silver;
    return LoyaltyTier.Bronze;
  }

  // TRIGGER METHODS 
 
  async awardWelcomeBonus(userId: number) {
    return this.addPoints(
      userId,
      POINTS_CONFIG.WELCOME_BONUS,
      LoyaltyTransactionType.WelcomeBonus,
      'Welcome bonus for joining EventCraft!',
    );
  }

  async awardAttendancePoints(userId: number, eventId: number, eventTitle: string, isSponsored: boolean) {
    const points = isSponsored 
      ? POINTS_CONFIG.SPONSORED_ATTENDANCE 
      : POINTS_CONFIG.ATTENDANCE;
    
    const type = isSponsored 
      ? LoyaltyTransactionType.SponsoredAttendance 
      : LoyaltyTransactionType.Attendance;

    return this.addPoints(
      userId,
      points,
      type,
      `Attended: ${eventTitle}`,
      eventId,
    );
  }


  async awardReviewPoints(userId: number, eventId: number, eventTitle: string) {
    return this.addPoints(
      userId,
      POINTS_CONFIG.REVIEW,
      LoyaltyTransactionType.Review,
      `Reviewed: ${eventTitle}`,
      eventId,
    );
  }

  /**
   * Get points configuration (for frontend )
   */
  getPointsConfig() {
    return {
      welcomeBonus: POINTS_CONFIG.WELCOME_BONUS,
      attendance: POINTS_CONFIG.ATTENDANCE,
      sponsoredAttendance: POINTS_CONFIG.SPONSORED_ATTENDANCE,
      review: POINTS_CONFIG.REVIEW,
      tierThresholds: TIER_THRESHOLDS,
    };
  }
}
