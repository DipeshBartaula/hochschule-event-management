import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ShopService } from './shop.service';
import { ShopFileUploadService } from './shop-file-upload.service';

interface SafeUser {
  user_id: number;
  email: string;
  role: string;
}

@Controller('shop')
@UseGuards(JwtAuthGuard)
export class ShopController {
  constructor(
    private readonly shopService: ShopService,
    private readonly fileUploadService: ShopFileUploadService,
  ) {}


  //SHOP ITEMS (Event Owner)
  @Post('items')
  @UseInterceptors(FileInterceptor('image'))
  async createItem(
    @Req() req: Request & { user: SafeUser },
    @Body() body: { name: string; description?: string; points_cost: string },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const ownerId = req.user.user_id;
    
    let imagePath: string | undefined;
    if (file) {
      imagePath = await this.fileUploadService.saveShopItemImage(file);
    }

    return this.shopService.createItem(ownerId, {
      name: body.name,
      description: body.description,
      points_cost: parseInt(body.points_cost, 10),
      image_path: imagePath,
    });
  }

  @Get('items/my')
  async getMyItems(@Req() req: Request & { user: SafeUser }) {
    const ownerId = req.user.user_id;
    return this.shopService.getOwnerItems(ownerId);
  }

  @Get('items/:id')
  async getItem(@Param('id', ParseIntPipe) id: number) {
    return this.shopService.getItemById(id);
  }

  @Put('items/:id')
  @UseInterceptors(FileInterceptor('image'))
  async updateItem(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request & { user: SafeUser },
    @Body() body: { name?: string; description?: string; points_cost?: string; is_active?: string },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const ownerId = req.user.user_id;

    let imagePath: string | undefined;
    if (file) {
      // Delete old image if exists
      const existingItem = await this.shopService.getItemById(id);
      if (existingItem.image_path) {
        await this.fileUploadService.deleteShopItemImage(existingItem.image_path);
      }
      imagePath = await this.fileUploadService.saveShopItemImage(file);
    }

    return this.shopService.updateItem(id, ownerId, {
      name: body.name,
      description: body.description,
      points_cost: body.points_cost ? parseInt(body.points_cost, 10) : undefined,
      image_path: imagePath,
      is_active: body.is_active ? body.is_active === 'true' : undefined,
    });
  }

  @Delete('items/:id')
  async deleteItem(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request & { user: SafeUser },
  ) {
    const ownerId = req.user.user_id;
    
    // Delete associated image if exists
    const item = await this.shopService.getItemById(id);
    if (item.image_path) {
      await this.fileUploadService.deleteShopItemImage(item.image_path);
    }

    return this.shopService.deleteItem(id, ownerId);
  }

  // BONUS SHOP 

  @Get('items')
  async getAllItems() {
    return this.shopService.getAllActiveItems();
  }

  @Post('redeem/:itemId')
  async redeemItem(
    @Param('itemId', ParseIntPipe) itemId: number,
    @Req() req: Request & { user: SafeUser },
  ) {
    const userId = req.user.user_id;
    return this.shopService.redeemItem(userId, itemId);
  }

  @Get('my-redemptions')
  async getMyRedemptions(@Req() req: Request & { user: SafeUser }) {
    const userId = req.user.user_id;
    return this.shopService.getUserRedemptions(userId);
  }
}
