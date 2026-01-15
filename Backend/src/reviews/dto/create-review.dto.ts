import { IsNumber, IsNotEmpty, IsString, Min, Max, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ example: 12, description: 'Event ID' })
  @IsNumber()
  @IsNotEmpty()
  eventId: number;

  @ApiProperty({ example: 5, description: 'User ID' })
  @IsNumber()
  @IsNotEmpty()
  userId: number;

  @ApiProperty({ example: 4, description: 'Rating from 1 to 5', minimum: 1, maximum: 5 })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Amazing event!', description: 'Review comment', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}
