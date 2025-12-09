import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEventDto {
  @ApiProperty({ example: 'Tech Summit 2024' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiProperty({
    example: 'The biggest tech conference of the year.',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Type(() => Number)
  categoryId!: number;

  @ApiProperty({ example: 52.5200, description: 'Latitude coordinate' })
  @IsNumber()
  @Type(() => Number)
  latitude!: number;

  @ApiProperty({ example: 13.4050, description: 'Longitude coordinate' })
  @IsNumber()
  @Type(() => Number)
  longitude!: number;

  @ApiProperty({ 
    example: 'Berlin, Germany', 
    description: 'Location address or name'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location!: string;

  @ApiProperty({ example: 'Conference', description: 'Type of event' })
  @IsString()
  @IsNotEmpty()
  eventType!: string;

  @ApiProperty({ example: '2025-01-20' })
  @IsDateString()
  eventDate!: string; // ISO date string (YYYY-MM-DD)

  @ApiProperty({ example: '09:00' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  eventTime!: string; // HH:mm or HH:mm:ss
}

