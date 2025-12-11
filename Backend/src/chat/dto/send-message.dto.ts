import { IsNotEmpty, IsNumber } from 'class-validator';

export class SendMessageDto {
  @IsNotEmpty()
  @IsNumber()
  chat_group_id: number;

  @IsNotEmpty()
  content: string;

  @IsNotEmpty()
  @IsNumber()
  sender_id: number;
}
