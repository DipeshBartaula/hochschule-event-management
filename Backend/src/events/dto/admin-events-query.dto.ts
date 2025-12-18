import { Type, Transform } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, Max, IsEnum, IsBoolean } from 'class-validator';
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

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Filter by disapproval reason presence. true = has disapproval_reason (changes requested), false = no disapproval_reason (pending review), undefined = all',
    example: false
  })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === true || value === false) return value;
    return undefined;
  })
  @IsBoolean()
  @IsOptional()
  hasDisapprovalReason?: boolean;
}

