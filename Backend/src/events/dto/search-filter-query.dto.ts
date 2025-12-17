import {
    IsOptional,
    IsString,
    IsNumber,
    IsBoolean,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class SearchFilterQueryDto {
    // Text search
    @IsOptional()
    @IsString()
    q?: string;

    // Filters
    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    dateStart?: string;

    @IsOptional()
    @IsString()
    dateEnd?: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsString()
    eventType?: string;

    // Price filters
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    priceMin?: number;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    priceMax?: number;

    @IsOptional()
    @IsBoolean()
    @Transform(({ value }) => value === 'true' || value === true)
    isFree?: boolean;

    // Capacity filter
    @IsOptional()
    @IsBoolean()
    @Transform(({ value }) => value === 'true' || value === true)
    hasAvailableSpots?: boolean;

    // Accessibility filter
    @IsOptional()
    @IsBoolean()
    @Transform(({ value }) => value === 'true' || value === true)
    hasSpecialArrangements?: boolean;

    // Pagination
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    limit?: number;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    offset?: number;
}
