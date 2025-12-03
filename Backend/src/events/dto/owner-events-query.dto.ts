import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Max,
} from 'class-validator';
import { Event_status } from '@prisma/client';

export class OwnerEventsQueryDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Max(50)
  @IsOptional()
  pageSize?: number = 10;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;

  @IsOptional()
  @IsEnum(Event_status)
  status?: Event_status;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  eventId?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  categoryId?: number;
}

