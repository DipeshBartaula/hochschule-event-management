import { IsString, IsOptional, IsArray, IsBoolean, ArrayMinSize } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProfileDto {
  @ApiPropertyOptional({ description: 'User bio/description', example: 'Tech enthusiast passionate about AI and startups' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ description: 'Location preference', example: 'Berlin, Frankfurt' })
  @IsOptional()
  @IsString()
  location_preference?: string;

  @ApiProperty({ description: 'Array of tag IDs', example: [1, 2, 3], type: [Number] })
  @IsArray()
  @ArrayMinSize(1)
  tag_ids: number[];

  @ApiProperty({ description: 'Array of category IDs for interests', example: [1, 2], type: [Number] })
  @IsArray()
  @ArrayMinSize(1)
  category_ids: number[];

  @ApiProperty({ description: 'Whether the profile is active', example: true })
  @IsBoolean()
  is_active: boolean;
}
