import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoyaltyService } from '../loyalty/loyalty.service';
import { LoyaltyTransactionType } from '@prisma/client';

@Injectable()
export class ShopService {
  constructor(
    private prisma: PrismaService,
    private loyaltyService: LoyaltyService,
  ) {}

  // SHOP ITEMS (Event Owner)

  async createItem(
    ownerId: number,
    data: { name: string; description?: string; points_cost: number; image_path?: string },
  ) {
    return this.prisma.shopItem.create({
      data: {
        name: data.name,
        description: data.description,
        points_cost: data.points_cost,
        image_path: data.image_path,
        owner_id: ownerId,
        is_active: true,
      },
    });
  }

  async getOwnerItems(ownerId: number) {
    return this.prisma.shopItem.findMany({
      where: { owner_id: ownerId },
      orderBy: { created_at: 'desc' },
    });
  }

  async getItemById(itemId: number) {
    const item = await this.prisma.shopItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new NotFoundException('Shop item not found');
    }

    return item;
  }

  async updateItem(
    itemId: number,
    ownerId: number,
    data: { name?: string; description?: string; points_cost?: number; image_path?: string; is_active?: boolean },
  ) {
    const item = await this.getItemById(itemId);

    if (item.owner_id !== ownerId) {
      throw new ForbiddenException('You can only update your own items');
    }

    return this.prisma.shopItem.update({
      where: { id: itemId },
      data: {
        name: data.name,
        description: data.description,
        points_cost: data.points_cost,
        image_path: data.image_path,
        is_active: data.is_active,
      },
    });
  }

  async deleteItem(itemId: number, ownerId: number) {
    const item = await this.getItemById(itemId);

    if (item.owner_id !== ownerId) {
      throw new ForbiddenException('You can only delete your own items');
    }

    await this.prisma.shopItem.delete({
      where: { id: itemId },
    });

    return { message: 'Item deleted successfully' };
  }

  //  BONUS SHOP 

  async getItemsForUser(userId: number) {

    // Find all event organizers whose events this user has attended
    const attendedEvents = await this.prisma.participation.findMany({
      where: {
        user_id: userId,
        status: 'Attended',
      },
      select: {
        Event: {
          select: {
            owner_id: true,
          },
        },
      },
    });

    const attendedOwnerIds = [
      ...new Set(
        attendedEvents
          .filter((p) => p.Event)
          .map((p) => p.Event!.owner_id),
      ),
    ];

    // If user hasn't attended any events, return empty array
    if (attendedOwnerIds.length === 0) {
      return [];
    }

    // Return only items from organizers whose events the user has attended
    return this.prisma.shopItem.findMany({
      where: {
        is_active: true,
        owner_id: { in: attendedOwnerIds },
      },
      orderBy: { created_at: 'desc' },
      include: {
        owner: {
          select: {
            user_id: true,
            full_name: true,
          },
        },
      },
    });
  }

  async redeemItem(userId: number, itemId: number) {
    const item = await this.getItemById(itemId);

    if (!item.is_active) {
      throw new BadRequestException('This item is no longer available');
    }

    // Check if user has attended any event from this item's owner
    const hasAttendedOwnerEvent = await this.prisma.participation.findFirst({
      where: {
        user_id: userId,
        status: 'Attended',
        Event: {
          owner_id: item.owner_id,
        },
      },
    });

    if (!hasAttendedOwnerEvent) {
      throw new ForbiddenException('You can only redeem items from organizers whose events you have attended');
    }

    // Get user's loyalty account
    const account = await this.loyaltyService.getOrCreateAccount(userId);

    const redemption = await this.prisma.$transaction(async (tx) => {
      const updateResult = await tx.loyaltyAccount.updateMany({
        where: {
          user_id: userId,
          total_points: { gte: item.points_cost },
        },
        data: {
          total_points: { decrement: item.points_cost },
        },
      });

      if (updateResult.count === 0) {
        // Fetched the current balance inside transaction for accurate error message
        const latestAccount = await tx.loyaltyAccount.findUnique({
          where: { loyalty_id: account.loyalty_id },
          select: { total_points: true },
        });
        const currentPoints = latestAccount?.total_points ?? account.total_points;
        throw new BadRequestException(
          `Insufficient points. You have ${currentPoints} points but need ${item.points_cost} points.`,
        );
      }

      const createdRedemption = await tx.redemption.create({
        data: {
          user_id: userId,
          item_id: itemId,
          points_spent: item.points_cost,
          status: 'COMPLETED',
        },
      });

      await tx.loyaltyTransaction.create({
        data: {
          loyalty_id: account.loyalty_id,
          points: -item.points_cost,
          type: LoyaltyTransactionType.Redemption,
          description: `Redeemed: ${item.name}`,
          reference_id: itemId,
        },
      });

      return createdRedemption;
    });

    return {
      success: true,
      message: `Successfully redeemed "${item.name}" for ${item.points_cost} points`,
      redemption: {
        id: redemption.id,
        itemName: item.name,
        pointsSpent: item.points_cost,
        createdAt: redemption.created_at,
      },
    };
  }

  async getUserRedemptions(userId: number) {
    return this.prisma.redemption.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      include: {
        item: {
          select: {
            id: true,
            name: true,
            description: true,
            image_path: true,
          },
        },
      },
    });
  }
}
