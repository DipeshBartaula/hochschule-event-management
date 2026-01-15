import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RespondRequestDto {
  @ApiProperty({
    description: 'Action to take on the request',
    enum: ['accept', 'reject'],
    example: 'accept',
  })
  @IsEnum(['accept', 'reject'])
  action: 'accept' | 'reject';
}
