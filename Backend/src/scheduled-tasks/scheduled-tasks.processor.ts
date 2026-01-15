import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ScheduledTasksService } from './scheduled-tasks.service';

@Injectable()
export class ScheduledTasksProcessor {
  private readonly logger = new Logger(ScheduledTasksProcessor.name);

  constructor(private readonly scheduledTasksService: ScheduledTasksService) {}

  /**
   * Check for events that should be marked as Ongoing
   * Runs every minute
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async handleUpdateEventsToOngoing() {
    this.logger.debug('Running scheduled task: Update events to Ongoing');
    await this.scheduledTasksService.updateEventsToOngoing();
  }

  /**
   * Check for events that should be marked as Ended
   * Runs every minute
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async handleUpdateEventsToEnded() {
    this.logger.debug('Running scheduled task: Update events to Ended');
    await this.scheduledTasksService.updateEventsToEnded();
  }

  /**
   * Disable reviews and generate summaries for events that ended 1 week ago
   * Runs daily at midnight
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDisableReviewsAndGenerateSummaries() {
    this.logger.debug('Running scheduled task: Disable reviews and generate summaries');
    await this.scheduledTasksService.disableReviewsAndGenerateSummaries();
  }
}
