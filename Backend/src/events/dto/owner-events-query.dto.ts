import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Max,
} from 'class-validator';
import { Event_status } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class OwnerEventsQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ default: 10, maximum: 50 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Max(50)
  @IsOptional()
  pageSize?: number = 10;

  @ApiPropertyOptional({
    description: 'Search term applied to event title or category name',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;

  @ApiPropertyOptional({ enum: Event_status })
  @IsOptional()
  @IsEnum(Event_status)
  status?: Event_status;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  eventId?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  categoryId?: number;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Filter by disapproval reason presence. true = has disapproval_reason (changes requested), false = no disapproval_reason (pending review), undefined = all',
  })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === true || value === false) return value;
    return undefined;
  })
  @IsOptional()
  hasDisapprovalReason?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Filter for upcoming events (event_date >= now)',
  })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsOptional()
  upcoming?: boolean;
}

