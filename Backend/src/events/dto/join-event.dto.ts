import { IsNumber, IsNotEmpty } from 'class-validator';

export class JoinEventDto {
    @IsNumber()
    @IsNotEmpty()
    event_id: number;

    @IsNumber()
    @IsNotEmpty()
    user_id: number;
}