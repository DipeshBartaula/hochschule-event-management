import { Module } from '@nestjs/common';
import { ShopController } from './shop.controller';
import { ShopService } from './shop.service';
import { ShopFileUploadService } from './shop-file-upload.service';
import { PrismaModule } from '../prisma/prisma.module';
import { LoyaltyModule } from '../loyalty/loyalty.module';

@Module({
  imports: [PrismaModule, LoyaltyModule],
  controllers: [ShopController],
  providers: [ShopService, ShopFileUploadService],
  exports: [ShopService],
})
export class ShopModule {}
