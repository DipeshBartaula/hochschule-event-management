export class LoadMessagesDto {
  chat_group_id: number;
  cursor?: number; // message_id
  limit?: number;
}
