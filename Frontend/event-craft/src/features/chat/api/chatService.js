import api from "../../../lib/api";
import { socket } from "../../../lib/socket";

const chatService = {
  
  _getLocalChats() {
    try {
      return JSON.parse(localStorage.getItem('chat_messages') || '{}');
    } catch { return {}; }
  },

  _saveLocalChat(chatId, messages) {
    const chats = this._getLocalChats();
    chats[chatId] = messages;
    localStorage.setItem('chat_messages', JSON.stringify(chats));
  },

  _getLocalInbox(userId) {
    try {
      return JSON.parse(localStorage.getItem(`inbox_${userId}`) || '[]');
    } catch { return []; }
  },

  getMessages(groupId) {
    return this._getLocalChats()[groupId] || [];
  },

  _addToInbox(userId, chatDetails) {
    const inbox = this._getLocalInbox(userId);
    const existingIndex = inbox.findIndex(c => c.chat_group_id === chatDetails.chat_group_id);

    const entry = {
      ...chatDetails,
      timestamp: new Date().toISOString()
    };
    
    if (chatDetails.lastMessage !== undefined) {
      entry.last_message = chatDetails.lastMessage;
    }

    if (existingIndex >= 0) {
      inbox[existingIndex] = { ...inbox[existingIndex], ...entry };
    } else {
      inbox.push(entry);
    }
    localStorage.setItem(`inbox_${userId}`, JSON.stringify(inbox));
  },

  connect() {
    if (!socket.connected) {
      console.log("Connecting socket (Mock Wrapper)...");
      try { socket.connect(); } catch (e) { console.warn("Socket connect failed", e); }
    }
  },

  disconnect() {
    if (socket.connected) {
      socket.disconnect();
    }
  },

  joinGroup({ userId, groupId }) {
    console.log("Joining group (Mock)", groupId);
    
    socket.emit("join_group", { user_id: userId, chat_group_id: groupId });

    
    
    this._addToInbox(userId, {
      chat_group_id: groupId,
      title: `Event ${groupId}`,
      type: 'Event',
      unread_count: 0
    });
  },

  load_older_messages({ chat_group_id, beforeMessageId, limit = 20 }) {
    
  },

  onLoadingMessages(callback) { socket.on("older_messages", callback); },
  offLoadingMessages(callback) { socket.off("older_messages", callback); },

  onNewMessage(callback) {
    socket.on("new_message", callback);
  },
  offNewMessage(callback) { socket.off("new_message", callback); },

  onUnreadMessages(callback) {
    socket.on("unread_messages", callback);
  },
  offUnreadMessages(callback) { socket.off("unread_messages", callback); },

  markRead({ groupId, lastMessageId, userId }) {
    socket.emit("mark_read", { chat_group_id: groupId, last_message_id: lastMessageId, user_id: userId });
  },

  sendMessage({ groupId, content, senderId, tempId }) {
    console.log("Sending message (Mock+Real)", { groupId, content });

    
    const allChats = this._getLocalChats();
    const groupMsgs = allChats[groupId] || [];
    const newMsg = {
      message_id: tempId || `local_${Date.now()}`,
      content,
      sender_id: senderId,
      timestamp: new Date().toISOString(),
      User: { full_name: 'You' } 
    };
    groupMsgs.push(newMsg);
    this._saveLocalChat(groupId, groupMsgs);

    
    this._addToInbox(senderId, {
      chat_group_id: groupId,
      title: `Event ${groupId}`,
      type: 'Event',
      lastMessage: content,
      unread_count: 0
    });

    
    socket.emit("send_message", { chat_group_id: groupId, content, sender_id: senderId });
  },

  async startPrivateChatWithOwner({ senderId, eventId }) {
    
    const chatId = `private_${senderId}_${eventId}`;
    this._addToInbox(senderId, {
      chat_group_id: chatId,
      title: 'Event Owner',
      type: 'Private',
      unread_count: 0
    });
    return { chat_group_id: chatId };
  },

  async getUserInbox(userId) {
    return this._getLocalInbox(userId);
  },
};
export default chatService;
