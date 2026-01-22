import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { ChatService } from './chat.service';
import { Socket } from 'socket.io';
import { SendMessageDto } from './dto/send-message.dto';
import { LoadMessagesDto } from './dto/load-messages.dto';
import { MarkMessageReadDto } from './dto/mark-message-read.dto';

// const allowedOrigins = process.env.CORS_ORIGINS
//   ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim())
//   : ['*'];

const allowedOrigins = '*'; // just for testing purpose

@WebSocketGateway({
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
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
    try {
      client.join(`chat_group_${payload.chat_group_id}`);
      console.log(
        `User ${payload.user_id} joined group chat_group_${payload.chat_group_id}`,
      );
    } catch (error) {
      console.error('Error joining group:', error);
      client.emit('error', { message: 'Failed to join group' });
    }
  }

  @SubscribeMessage('leave_group')
  async handleLeaveGroup(
    client: Socket,
    payload: {
      user_id: number;
      chat_group_id: number;
    },
  ) {
    try {
      client.leave(`chat_group_${payload.chat_group_id}`);
      console.log(
        `User ${payload.user_id} left group chat_group_${payload.chat_group_id}`,
      );
    } catch (error) {
      console.error('Error leaving group:', error);
      client.emit('error', { message: 'Failed to leave group' });
    }
  }

  @SubscribeMessage('join_all_groups')
  async handleJoinAllGroups(client: Socket, payload: { user_id: number }) {
    try {
      const groupIds = await this.chatService.getUserChatGroupIds(
        payload.user_id,
      );
      for (const groupId of groupIds) {
        client.join(`chat_group_${groupId}`);
      }
      console.log(
        `User ${payload.user_id} joined ${groupIds.length} chat groups`,
      );
      client.emit('joined_all_groups', { count: groupIds.length });
    } catch (error) {
      console.error('Error joining all groups:', error);
      client.emit('error', { message: 'Failed to join all groups' });
    }
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(client: Socket, dto: SendMessageDto) {
    try {
      const saveMessage = await this.chatService.saveMessage(
        dto.chat_group_id,
        dto.sender_id,
        dto.content,
      );
      client
        .to(`chat_group_${dto.chat_group_id}`)
        .emit('new_message', saveMessage);
    } catch (error) {
      console.error('Error :', error);
      client.emit('error', { message: 'Failed to send message' });
    }
  }

  @SubscribeMessage('load_older_messages')
  async handleLoadOlderMessages(client: Socket, dto: LoadMessagesDto) {
    try {
      const olderMessages = await this.chatService.getRecentMessages(
        dto.chat_group_id,
        dto.cursor,
        dto.limit,
      );
      client.emit('older_messages', olderMessages);
    } catch (error) {
      console.error('Error loading older messages:', error);
      client.emit('error', { message: 'Failed to load older messages' });
    }
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(client: Socket, payload: MarkMessageReadDto) {
    try {
      await this.chatService.markMessagesRead(
        payload.user_id,
        payload.chat_group_id,
        payload.last_message_id,
      );
    } catch (error) {
      console.error('Error marking messages as read:', error);
      client.emit('error', { message: 'Failed to mark messages as read' });
    }
  }
}
