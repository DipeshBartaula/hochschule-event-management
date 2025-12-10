import { Module } from '@nestjs/common';
import { EventController } from './events.controller';
@Module({
    controllers: [EventController],
})
export class EventModule { }
