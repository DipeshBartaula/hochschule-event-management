import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './modules/health/health.module';
import { UsersModule } from './users/users.module';
import { EventsModule } from './events/events.module';
import { ChatModule } from './chat/chat.module';
import { AuthModule } from './auth/auth.module';
import { HomeModule } from './home/home.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RouteRolesGuard } from './auth/route-roles.guard';
import { FilterModule } from './filter/filter.module';
import { OrganizerModule } from './organizer/organizer.module';
import { CategoriesModule } from './categories/categories.module';
import { ReviewsModule } from './reviews/reviews.module';
import { ScheduledTasksModule } from './scheduled-tasks/scheduled-tasks.module';
import { CoffeeBuddiesModule } from './coffee-buddies/coffee-buddies.module';
import { NotificationsModule } from './notifications/notifications.module';
import { LoyaltyModule } from './loyalty/loyalty.module';
import { ShopModule } from './shop/shop.module';
import { SponsorshipModule } from './sponsorship/sponsorship.module';

@Module({
  imports: [
    PrismaModule,
    HealthModule,
    UsersModule,
    EventsModule,
    ChatModule,
    AuthModule,
    HomeModule,
    FilterModule,
    OrganizerModule,
    CategoriesModule,
    ReviewsModule,
    ScheduledTasksModule,
    CoffeeBuddiesModule,
    NotificationsModule,
    LoyaltyModule,
    ShopModule,
    SponsorshipModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // JWT authentication guard (global, but skips public routes)
    },
    {
      provide: APP_GUARD,
      useClass: RouteRolesGuard, // Role-based authorization guard (global)
    },
  ],
})
export class AppModule { }
