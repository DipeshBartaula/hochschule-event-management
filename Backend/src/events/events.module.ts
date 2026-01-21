import { Module, forwardRef } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventSearchEngine } from './events.search';
import { AiService } from './ai.service';
import { FileUploadService } from './file-upload.service';
import { LoyaltyModule } from '../loyalty/loyalty.module';

@Module({
  imports: [forwardRef(() => LoyaltyModule)],
  controllers: [EventsController],
  providers: [EventsService, EventSearchEngine, AiService, FileUploadService],
  exports: [EventSearchEngine],
})
export class EventsModule {}
