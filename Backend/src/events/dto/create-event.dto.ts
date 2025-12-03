import { IsDateString, IsInt, IsNotEmpty, IsString, MaxLength, Matches } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsInt()
  @Type(() => Number)
  categoryId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location!: string;

  @IsDateString()
  eventDate!: string; // ISO date string (YYYY-MM-DD)

  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  eventTime!: string; // HH:mm or HH:mm:ss
}

