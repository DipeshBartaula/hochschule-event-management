import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventSearchEngine } from './events.search';
// import { EventsGateway } from './events.gateway';

@Module({
  controllers: [EventsController],
  providers: [EventsService, EventSearchEngine],
  exports: [EventSearchEngine],
})
export class EventsModule {}
