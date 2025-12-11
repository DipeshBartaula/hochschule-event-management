import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestChangesDto {
  @ApiProperty({
    description: 'Reason for requesting changes to the event',
    example: 'Please provide more details about the event location and add contact information.',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}