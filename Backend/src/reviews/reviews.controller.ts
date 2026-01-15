import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a review for an event' })
  @ApiBody({ type: CreateReviewDto })
  @ApiResponse({
    status: 201,
    description: 'Review created successfully',
    schema: {
      example: {
        reviewId: 91,
        eventId: 12,
        userId: 5,
        userName: 'Prit Dholariya',
        rating: 4,
        comment: 'Amazing event!',
        createdAt: '2026-01-13T12:30:00Z',
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'User already reviewed this event',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data',
  })
  async addReview(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.addReview(createReviewDto);
  }

  @Get('event/:eventId')
  @ApiOperation({ summary: 'Get all reviews for an event' })
  @ApiParam({
    name: 'eventId',
    type: Number,
    description: 'Event ID',
    example: 12,
  })
  @ApiResponse({
    status: 200,
    description: 'Reviews retrieved successfully',
    schema: {
      example: {
        averageRating: 4.2,
        totalReviews: 5,
        reviews: [
          {
            reviewId: 91,
            userId: 5,
            userName: 'Prit Dholariya',
            rating: 4,
            comment: 'Amazing event!',
            createdAt: '2026-01-13T12:30:00Z',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Event not found',
  })
  async getEventReviews(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.reviewsService.getEventReviews(eventId);
  }
}
