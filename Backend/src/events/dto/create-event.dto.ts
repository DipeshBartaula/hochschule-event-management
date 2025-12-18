import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Matches,
  IsBoolean,
  IsUrl,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, ApiBody } from '@nestjs/swagger';

export class CreateEventDto {
  @ApiProperty({ example: 'Tech Summit 2024' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  eventTitle!: string;

  @ApiProperty({
    example: 'The biggest tech conference of the year.',
  })
  @IsString()
  @IsNotEmpty()
  eventDescription!: string;


  @ApiProperty({ example: 1 })
  @IsInt()
  @Type(() => Number)
  eventCategory!: number;

  @ApiProperty({ example: '2025-01-20' })
  @IsDateString()
  eventDate!: string; // ISO date string (YYYY-MM-DD)

  @ApiProperty({ example: '09:00' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  eventStartTime!: string; // HH:mm or HH:mm:ss

  @ApiProperty({ example: '17:00' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  eventEndTime!: string; // HH:mm or HH:mm:ss

  @ApiProperty({ example: false })
  @IsBoolean()
  @Transform(({ value }) => value === true || value === 'true' || value === 1 || value === '1')
  petsAllowed!: boolean;

  @ApiPropertyOptional({
    example: 'Wheelchair accessible, Sign language interpreter available',
    description: 'Special arrangements for the event'
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialArrangements?: string;

  @ApiProperty({
    example: 'Berlin, Germany',
    description: 'Location address or name'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  eventLocation!: string;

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

