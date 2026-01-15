import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ScheduledTasksService } from './scheduled-tasks.service';
import { ScheduledTasksProcessor } from './scheduled-tasks.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { CoffeeBuddiesModule } from '../coffee-buddies/coffee-buddies.module';

@Module({
  imports: [ScheduleModule.forRoot(), PrismaModule, CoffeeBuddiesModule],
  providers: [ScheduledTasksService, ScheduledTasksProcessor],
  exports: [ScheduledTasksService],
})
export class ScheduledTasksModule {}
