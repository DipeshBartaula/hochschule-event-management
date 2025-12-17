import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CategoriesQueryDto {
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
}
