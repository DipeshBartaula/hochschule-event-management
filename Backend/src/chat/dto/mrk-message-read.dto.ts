import { IsNotEmpty, IsNumber } from 'class-validator';

export class MrkMessageReadDto {
  @IsNotEmpty()
  @IsNumber()
  chat_group_id: number;

  @IsNotEmpty()
  @IsNumber()
  last_message_id: number;

  @IsNotEmpty()
  @IsNumber()
  user_id: number;
}
