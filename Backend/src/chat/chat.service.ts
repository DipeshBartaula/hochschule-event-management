import { ConsoleLogger, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async saveMessage(chat_group_id: number, sender_id: number, content: string) {
    try {
      console.log(
        'Saving message for sender:',
        sender_id,
        'with content:',
        content,
      );
      const newMessage = await this.prisma.chatMessage.create({
        data: {
          chat_group_id: chat_group_id,
          sender_id: sender_id,
          content: content,
        },
        include: { User: { select: { full_name: true } } },
      });
      await this.prisma.chatGroupMember.updateMany({
        where: {
          chat_group_id: chat_group_id,
          user_id: sender_id,
        },
        data: {
          last_read_message_id: newMessage.message_id,
        },
      });
      return newMessage;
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
      const messages = await this.prisma.chatMessage.findMany({
        where: {
          chat_group_id: chat_group_id,
          message_id: before_cursor ? { lt: before_cursor } : undefined,
        },
        include: { User: { select: { full_name: true } } },
        orderBy: { message_id: 'desc' },
        take: limit,
      });
      return messages.reverse();
    } catch (error) {
      console.error('Error fetching recent messages:', error);
      throw error;
    }
  }

  async getUnreadMessages(user_id: number, chat_group_id: number) {
    try {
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

  async markMessagesRead(
    user_id: number,
    chat_group_id: number,
    cursor_id: number,
  ) {
    try {
      return await this.prisma.chatGroupMember.update({
        where: {
          chat_group_id_user_id: {
            chat_group_id: chat_group_id,
            user_id: user_id,
          },
        },
        data: { last_read_message_id: cursor_id },
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  async getEventOwnerId(event_id: number) {
    const owner = await this.prisma.event.findUnique({
      where: { event_id },
      select: { owner_id: true },
    });

    if (!owner) {
      throw new Error('invalid event id');
    }
    return owner.owner_id;
  }

  async privateChat(sender_id: number, receiver_id: number) {
    if (sender_id === receiver_id) {
      throw new Error('Cannot create private chat with oneself');
    }

    const users = await this.prisma.user.findMany({
      where: {
        user_id: { in: [sender_id, receiver_id] },
      },
    });

    if (users.length !== 2) {
      throw new Error('One or both users not found');
    }

    let chat_group = await this.prisma.chatGroup.findFirst({
      where: {
        type: 'Private',
        event_id: null,
        AND: [
          { ChatGroupMember: { some: { user_id: sender_id } } },
          { ChatGroupMember: { some: { user_id: receiver_id } } },
        ],
      },
      include: { ChatGroupMember: true },
    });

    if (!chat_group) {
      const new_chat_group = await this.prisma.chatGroup.create({
        data: {
          type: 'Private',
          ChatGroupMember: {
            create: [{ user_id: sender_id }, { user_id: receiver_id }],
          },
        },
      });
      return new_chat_group;
    }
    return chat_group;
  }

  async getUsersInbox(user_id: number) {
    try {
      const chatGroups = await this.prisma.chatGroup.findMany({
        where: {
          ChatGroupMember: {
            some: {
              user_id: user_id,
            },
          },
          is_active: true,
        },
        include: {
          Event: {
            select: {
              title: true,
            },
          },
          ChatGroupMember: {
            include: {
              User: {
                select: {
                  user_id: true,
                  full_name: true,
                },
              },
            },
          },
          ChatMessage: {
            orderBy: {
              timestamp: 'desc',
            },
            take: 1,
          },
        },
      });

      chatGroups.sort((a, b) => {
        const aTimestamp = a.ChatMessage[0]?.timestamp;
        const bTimestamp = b.ChatMessage[0]?.timestamp;
        return (bTimestamp?.getTime?.() || 0) - (aTimestamp?.getTime?.() || 0);
      });

      const inbox = await Promise.all(
        chatGroups.map(async (group) => {
          const currentUserMember = group.ChatGroupMember.find(
            (member) => member.user_id === user_id,
          );
          const lastReadMessageId =
            currentUserMember?.last_read_message_id ?? 0;

          const unreadCount = await this.prisma.chatMessage.count({
            where: {
              chat_group_id: group.chat_group_id,
              message_id: {
                gt: lastReadMessageId,
              },
              sender_id: {
                not: user_id,
              },
            },
          });

          let title = 'Unknown';
          if (group.type === 'Event' && group.Event) {
            title = group.Event.title;
          } else if (group.type === 'Private') {
            const otherMember = group.ChatGroupMember.find(
              (member) => member.user_id !== user_id,
            );
            title = otherMember?.User.full_name || 'Unknown User';
          }

          return {
            chat_group_id: group.chat_group_id,
            title: title,
            type: group.type,
            last_message: group.ChatMessage[0] || '',
            unread_count: unreadCount,
            event_id: group.event_id,
          };
        }),
      );

      return inbox;
    } catch (error) {
      console.error('Error fetching user inbox:', error);
      throw error;
    }
  }

  async getUserChatGroupIds(userId: number): Promise<number[]> {
    const groups = await this.prisma.chatGroupMember.findMany({
      where: { user_id: userId },
      select: { chat_group_id: true },
    });
    return groups.map((g) => g.chat_group_id);
  }
}
