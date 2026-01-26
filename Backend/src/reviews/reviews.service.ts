import { Injectable, ConflictException, BadRequestException, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { Participation_status, Event_status } from '@prisma/client';
import { LoyaltyService } from '../loyalty/loyalty.service';

@Injectable()
export class ReviewsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => LoyaltyService))
    private loyaltyService: LoyaltyService,
  ) {}

  async addReview(dto: CreateReviewDto) {
    // Check if event exists
    const event = await this.prisma.event.findUnique({
      where: { event_id: dto.eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check if event status is "Ended" (only ended events can have reviews)
    if (event.status !== Event_status.Ended && (event.status as string) !== 'Ended') {
      throw new BadRequestException('Reviews can only be submitted for ended events');
    }

    // Check if reviews are disabled for this event (1 week after event ended)
    if (event.reviews_disabled_at) {
      throw new BadRequestException('Reviews are no longer accepted for this event');
    }

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { user_id: dto.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user has already reviewed this event
    const existingReview = await this.prisma.review.findUnique({
      where: {
        event_id_user_id: {
          event_id: dto.eventId,
          user_id: dto.userId,
        },
      },
    });

    if (existingReview) {
      throw new ConflictException('User already reviewed this event');
    }

    // Check if user has attended the event (required for review)
    const participation = await this.prisma.participation.findFirst({
      where: {
        user_id: dto.userId,
        event_id: dto.eventId,
        status: Participation_status.Attended,
      },
    });

    if (!participation) {
      throw new BadRequestException(
        'You must have attended this event to submit a review',
      );
    }

    // Validate rating
    if (dto.rating < 1 || dto.rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    // Create review
    const review = await this.prisma.review.create({
      data: {
        event_id: dto.eventId,
        user_id: dto.userId,
        rating: dto.rating,
        comment: dto.comment || null,
      },
      include: {
        User: {
          select: {
            full_name: true,
          },
        },
      },
    });

    // Award loyalty points for writing a review
    try {
      await this.loyaltyService.awardReviewPoints(
        dto.userId,
        dto.eventId,
        event.title,
      );
    } catch (error) {
      console.error('Failed to award review points:', error);
      // Don't fail review if loyalty fails
    }

    return {
      reviewId: review.review_id,
      eventId: review.event_id,
      userId: review.user_id,
      userName: review.User.full_name,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.created_at,
    };
  }

  async getEventReviews(eventId: number) {
    // Check if event exists
    const event = await this.prisma.event.findUnique({
      where: { event_id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Get all reviews for the event
    const reviews = await this.prisma.review.findMany({
      where: { event_id: eventId },
      include: {
        User: {
          select: {
            full_name: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Calculate average rating
    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      totalReviews: totalReviews,
      reviews: reviews.map((review) => ({
        reviewId: review.review_id,
        userId: review.user_id,
        userName: review.User.full_name,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.created_at,
      })),
    };
  }
}
