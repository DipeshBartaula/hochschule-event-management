import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { ChatService } from './chat.service';
import { Socket } from 'socket.io';
import { SendMessageDto } from './dto/send-message.dto';
import { Server } from 'http';
import { LoadMessagesDto } from './dto/load-messages.dto';

@WebSocketGateway({
  cors: {
    origin: '*', // In production, replace with your frontend URL
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  @SubscribeMessage('message')
  handleMessage(client: any, payload: any): string {
    return 'Hello world!';
  }
  constructor(private chatService: ChatService) {}

  async handleConnection(client: Socket) {
    console.log('Client connected:', client.id);
  }

  async handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.id);
  }

  @SubscribeMessage('join_group')
  async handleJoinGroup(
    client: Socket,
    payload: {
      user_id: number;
      chat_group_id: number;
    },
  ) {
    client.join(`chat_group_${payload.chat_group_id}`);

    const getUnreadMessages = await this.chatService.getUnreadMessages(
      payload.user_id,
      payload.chat_group_id,
    );
    console.log('Sending unread messages to user:', getUnreadMessages);
    client.emit('unread_messages', getUnreadMessages);
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    client: Socket,
    dto: SendMessageDto
  ) {
    try {
      console.log('Received message from sender:', dto.sender_id, 'with content:', dto);
      const saveMessage = await this.chatService.saveMessage(dto);
      console.log('Saved message:', saveMessage);
      client
        .to(`chat_group_${dto.chat_group_id}`)
        .emit('new_message', saveMessage);
    } catch (error) {
      client.emit('error', { message: 'Failed to send message' });
    }
  }

  @SubscribeMessage('load_older_messages')
  async handleLoadOlderMessages(client: Socket, dto: LoadMessagesDto) {
    const olderMessages = await this.chatService.getRecentMessages(
      dto.chat_group_id,
      dto.cursor,
      dto.limit,
    );
    client.emit('older_messages', olderMessages);
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    client: Socket,
    payload: {
      chat_group_id: number;
      last_message_id: number;
      user_id: number;
    },
  ) {
    await this.chatService.markMessagesRead(
      payload.user_id,
      payload.chat_group_id,
      payload.last_message_id,
    );
  }
}
