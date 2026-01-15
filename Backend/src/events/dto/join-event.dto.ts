import { IsNumber, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class JoinEventDto {
    @ApiProperty({ 
        example: 1, 
        description: 'The ID of the event to join',
        type: Number 
    })
    @IsNumber()
    @IsNotEmpty()
    @Type(() => Number)
    event_id: number;
}