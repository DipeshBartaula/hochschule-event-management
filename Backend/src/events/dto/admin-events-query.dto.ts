import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, Max, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Event_status } from '@prisma/client';

export class AdminEventsQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ default: 10, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Max(100)
  @IsOptional()
  pageSize?: number = 10;

  @ApiPropertyOptional({ 
    enum: Event_status,
    description: 'Filter events by status',
    example: 'Pending'
  })
  @IsEnum(Event_status)
  @IsOptional()
  status?: Event_status;
}

