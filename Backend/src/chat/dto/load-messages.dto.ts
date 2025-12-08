import {
  IsNotEmpty,
  IsNumber,
} from 'class-validator';


export class LoadMessagesDto {
  @IsNotEmpty()
  @IsNumber()
  chat_group_id: number;

  @IsNumber()
  cursor?: number; // message_id

  @IsNumber()
  limit?: number;
}
