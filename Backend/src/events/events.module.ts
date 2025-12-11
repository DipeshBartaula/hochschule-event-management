import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventSearchEngine } from './events.search';
import { AiService } from './ai.service';

@Module({
  controllers: [EventsController],
  providers: [EventsService, EventSearchEngine, AiService],
  exports: [EventSearchEngine],
})
export class EventsModule {}
