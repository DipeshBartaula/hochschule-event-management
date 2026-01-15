import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SendRequestDto {
  @ApiPropertyOptional({ description: 'Optional message to send with the connection request', example: 'Hi! Would love to connect!' })
  @IsOptional()
  @IsString()
  message?: string;
}
