import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Event_status } from '@prisma/client';

@Injectable()
export class ScheduledTasksService {
  private readonly logger = new Logger(ScheduledTasksService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Check and update events that should be marked as "Ongoing"
   * Runs every minute
   */
  async updateEventsToOngoing() {
    this.logger.log('Checking for events that should be marked as Ongoing...');
    
    const now = new Date();
    const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    try {
      // Find approved events that should be ongoing
      // Event date matches today AND current time is between start and end time
      const eventsToUpdate = await this.prisma.event.findMany({
        where: {
          status: Event_status.Approved,
          event_date: {
            lte: currentDate,
          },
        },
      });

      let updatedCount = 0;

      for (const event of eventsToUpdate) {
        // Combine event_date with event_start_time and event_end_time
        const eventDate = new Date(event.event_date);
        const startTime = new Date(event.event_start_time);
        const endTime = new Date(event.event_end_time);

        // Use UTC hours/minutes from the time field to avoid timezone issues
        // MySQL TIME fields are returned as Date objects with 1970-01-01 date
        const eventStartDateTime = new Date(
          eventDate.getFullYear(),
          eventDate.getMonth(),
          eventDate.getDate(),
          startTime.getUTCHours(),
          startTime.getUTCMinutes(),
          startTime.getUTCSeconds(),
        );

        const eventEndDateTime = new Date(
          eventDate.getFullYear(),
          eventDate.getMonth(),
          eventDate.getDate(),
          endTime.getUTCHours(),
          endTime.getUTCMinutes(),
          endTime.getUTCSeconds(),
        );

        // Check if event is currently happening
        if (now >= eventStartDateTime && now < eventEndDateTime) {
          await this.prisma.event.update({
            where: { event_id: event.event_id },
            data: { status: Event_status.Ongoing },
          });
          updatedCount++;
          this.logger.log(`Event ${event.event_id} (${event.title}) marked as Ongoing`);
        }
      }

      if (updatedCount > 0) {
        this.logger.log(`Updated ${updatedCount} event(s) to Ongoing status`);
      }
    } catch (error) {
      this.logger.error('Error updating events to Ongoing:', error);
    }
  }

  /**
   * Check and update events that should be marked as "Ended"
   * Runs every minute
   */
  async updateEventsToEnded() {
    this.logger.log('Checking for events that should be marked as Ended...');

    const now = new Date();
    const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    try {
      // Find ongoing or approved events that should be ended
      const eventsToCheck = await this.prisma.event.findMany({
        where: {
          status: {
            in: [Event_status.Ongoing, Event_status.Approved],
          },
          event_date: {
            lte: currentDate,
          },
        },
      });

      let updatedCount = 0;

      this.logger.log(`Found ${eventsToCheck.length} events to check for ending`);

      for (const event of eventsToCheck) {
        const eventDate = new Date(event.event_date);
        const endTime = new Date(event.event_end_time);

        // Use UTC hours/minutes from the time field to avoid timezone issues
        // MySQL TIME fields are returned as Date objects with 1970-01-01 date
        const endHours = endTime.getUTCHours();
        const endMinutes = endTime.getUTCMinutes();
        const endSeconds = endTime.getUTCSeconds();

        // Create full datetime for end
        const eventEndDateTime = new Date(
          eventDate.getFullYear(),
          eventDate.getMonth(),
          eventDate.getDate(),
          endHours,
          endMinutes,
          endSeconds,
        );

        this.logger.log(
          `Event ${event.event_id}: endTime raw=${event.event_end_time}, ` +
          `parsed=${endHours}:${endMinutes}, eventEndDateTime=${eventEndDateTime.toISOString()}, ` +
          `now=${now.toISOString()}, shouldEnd=${now >= eventEndDateTime}`
        );

        // Check if event has ended
        if (now >= eventEndDateTime) {
          await this.prisma.event.update({
            where: { event_id: event.event_id },
            data: { status: Event_status.Ended },
          });
          updatedCount++;
          this.logger.log(`Event ${event.event_id} (${event.title}) marked as Ended`);
        }
      }

      if (updatedCount > 0) {
        this.logger.log(`Updated ${updatedCount} event(s) to Ended status`);
      }
    } catch (error) {
      this.logger.error('Error updating events to Ended:', error);
    }
  }

  /**
   * Disable reviews for events that ended 1 week ago and generate EventSummary
   * Runs daily at midnight
   */
  async disableReviewsAndGenerateSummaries() {
    this.logger.log('Checking for events that need review disabling and summary generation...');

    const now = new Date();
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(now.getDate() - 7);

    try {
      // Find events that ended exactly 1 week ago (or earlier) and don't have reviews disabled yet
      const eventsToProcess = await this.prisma.event.findMany({
        where: {
          status: Event_status.Ended,
          reviews_disabled_at: null,
        },
        include: {
          Participation: true,
          Review: true,
        },
      });

      let processedCount = 0;

      for (const event of eventsToProcess) {
        const eventDate = new Date(event.event_date);
        const endTime = new Date(event.event_end_time);

        // Create full datetime for end
        const eventEndDateTime = new Date(
          eventDate.getFullYear(),
          eventDate.getMonth(),
          eventDate.getDate(),
          endTime.getHours(),
          endTime.getMinutes(),
          endTime.getSeconds(),
        );

        // Check if event ended at least 1 week ago
        const timeSinceEnd = now.getTime() - eventEndDateTime.getTime();
        const oneWeekInMs = 7 * 24 * 60 * 60 * 1000;

        if (timeSinceEnd >= oneWeekInMs) {
          // Calculate statistics
          const totalRegistered = event.Participation.filter(
            (p) => p.status === 'Registered' || p.status === 'Attended',
          ).length;
          const attendees = event.Participation.filter(
            (p) => p.status === 'Attended',
          ).length;
          const noShows = totalRegistered - attendees;

          // Calculate average rating
          const ratings = event.Review.map((r) => r.rating);
          const averageRating =
            ratings.length > 0
              ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
              : 0;

          // Use transaction to update event and create/update summary
          await this.prisma.$transaction(async (tx) => {
            // Disable reviews
            await tx.event.update({
              where: { event_id: event.event_id },
              data: { reviews_disabled_at: now },
            });

            // Create or update EventSummary
            const existingSummary = await tx.eventSummary.findUnique({
              where: { event_id: event.event_id },
            });

            if (existingSummary) {
              await tx.eventSummary.update({
                where: { summary_id: existingSummary.summary_id },
                data: {
                  total_registered: totalRegistered,
                  attendees: attendees,
                  no_shows: noShows,
                  average_rating: averageRating,
                  generated_at: now,
                },
              });
            } else {
              await tx.eventSummary.create({
                data: {
                  event_id: event.event_id,
                  total_registered: totalRegistered,
                  attendees: attendees,
                  no_shows: noShows,
                  average_rating: averageRating,
                  generated_at: now,
                },
              });
            }
          });

          processedCount++;
          this.logger.log(
            `Event ${event.event_id} (${event.title}): Reviews disabled, summary generated. Stats: ${totalRegistered} registered, ${attendees} attended, ${noShows} no-shows, ${averageRating.toFixed(2)} avg rating`,
          );
        }
      }

      if (processedCount > 0) {
        this.logger.log(`Processed ${processedCount} event(s) for review disabling and summary generation`);
      }
    } catch (error) {
      this.logger.error('Error disabling reviews and generating summaries:', error);
    }
  }
}
