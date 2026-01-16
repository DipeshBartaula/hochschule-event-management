import { Module } from '@nestjs/common';
import { CoffeeBuddiesController } from './coffee-buddies.controller';
import { CoffeeBuddiesService } from './coffee-buddies.service';
import { MatchingService } from './matching.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [CoffeeBuddiesController],
  providers: [CoffeeBuddiesService, MatchingService],
  exports: [CoffeeBuddiesService, MatchingService],
})
export class CoffeeBuddiesModule {}
