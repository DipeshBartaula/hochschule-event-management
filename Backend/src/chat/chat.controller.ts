import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { PrivateChatDto } from './dto/private-chat.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('chatWithOwner')
  // receiver_id is event_id here
  async chatWithOwner(@Body() privateChatDto: PrivateChatDto) {
    try {
      const event_owner_id = await this.chatService.getEventOwnerId(
        privateChatDto.receiver_id,
      );
      const chat_group = await this.chatService.privateChat(
        privateChatDto.sender_id,
        event_owner_id,
      );

      return chat_group;
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Post('private')
  async handlePivateChat(@Body() privateChatDto: PrivateChatDto) {
    try {
      return await this.chatService.privateChat(
        privateChatDto.sender_id,
        privateChatDto.receiver_id,
      );
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('inbox/:user_id')
  async getChatInbox(@Param('user_id', ParseIntPipe) user_id: number) {
    console.log('Fetching inbox for user:', user_id);
    return await this.chatService.getUsersInbox(user_id);
  }
}
