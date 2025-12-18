import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  IsBoolean,
  IsUrl,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateEventDto {
  @ApiPropertyOptional({ example: 'Updated Title' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  eventTitle?: string;

  @ApiPropertyOptional({
    example: 'Updated description',
  })
  @IsOptional()
  @IsString()
  eventDescription?: string;


  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  eventCategory?: number;

  @ApiPropertyOptional({ example: '2025-02-01' })
  @IsOptional()
  @IsDateString()
  eventDate?: string;

  @ApiPropertyOptional({ example: '09:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  eventStartTime?: string;

  @ApiPropertyOptional({ example: '17:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  eventEndTime?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === true || value === 'true' || value === 1 || value === '1')
  petsAllowed?: boolean;

  @ApiPropertyOptional({
    example: 'Wheelchair accessible',
    description: 'Special arrangements for the event'
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialArrangements?: string;

  @ApiPropertyOptional({
    example: 'Berlin, Germany',
    description: 'Location address or name'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  eventLocation?: string;

  @ApiPropertyOptional({
    example: 'Hall 25, Booth 10',
    description: 'Specific location details like building, floor, room, etc.'
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  locationDetails?: string;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  maxParticipants?: number;

  @ApiPropertyOptional({ example: 25.50 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  price?: number;

  // Legacy fields for backward compatibility
  @ApiPropertyOptional({ example: 52.5200, description: 'Latitude coordinate' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  latitude?: number;

  @ApiPropertyOptional({ example: 13.4050, description: 'Longitude coordinate' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  longitude?: number;

  @ApiPropertyOptional({ example: 'Conference', description: 'Type of event' })
  @IsOptional()
  @IsString()
  eventType?: string;
}

