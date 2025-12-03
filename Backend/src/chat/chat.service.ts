import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async saveMessage(dto: SendMessageDto) {
    try {
      console.log('Saving message for sender:', dto.sender_id, 'with content:', dto);
      return await this.prisma.chatMessage.create({
        data: {
          chat_group_id: dto.chat_group_id,
          sender_id: dto.sender_id,
          content: dto.content,
        },
      });
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  async getRecentMessages(
    chat_group_id: number,
    before_cursor?: number,
    limit?: number,
  ) {
    try {
      return await this.prisma.chatMessage.findMany({
        where: {
          chat_group_id: chat_group_id,
          message_id: before_cursor ? { lt: before_cursor } : undefined,
        },
        orderBy: { message_id: 'desc' },
        take: limit,
      });
    } catch (error) {
      console.error('Error fetching recent messages:', error);
      throw error;
    }
  }

  async getUnreadMessages(user_id: number, chat_group_id: number) {
    console.log('Fetching unread messages for user:', user_id, 'in chat group:', chat_group_id);
    try{

      const member = await this.prisma.chatGroupMember.findUnique({
        where: {
          chat_group_id_user_id: {
            chat_group_id: chat_group_id,
            user_id: user_id,
          },
        },
      });
      
      return this.prisma.chatMessage.findMany({
        where: {
          chat_group_id: chat_group_id,
          message_id: { gt: member?.last_read_message_id ?? 0 },
        },
        orderBy: { message_id: 'asc' },
      });
    } catch (error) {
      console.error('Error fetching unread messages:', error);
    }
  }

  async markAsRead(user_id: number, chat_group_id: number, message_id: number) {
    try {
      return await this.prisma.chatGroupMember.update({
        where: {
          chat_group_id_user_id: {
            chat_group_id: chat_group_id,
            user_id: user_id,
          },
        },
        data: { last_read_message_id: message_id },
      });
    } catch (error) {
      console.error('Error marking message as read:', error);
      throw error;
    }
  }

  
  async markMessagesRead(userId: number, chatGroupId: number, lastMessageId: number) {
    try {
      return await this.prisma.chatGroupMember.update({
        where: { chat_group_id_user_id: { chat_group_id: chatGroupId, user_id: userId } },
        data: { last_read_message_id: lastMessageId },
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }
}
