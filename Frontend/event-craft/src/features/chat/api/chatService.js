import api from "../../../lib/api";
import { socket } from "../../../lib/socket";
const chatService = {
  connect() {
    if (!socket.connected) {
      console.log("Connecting socket...");
      socket.connect();
    }
  },

  disconnect() {
    if (socket.connected) {
      console.log("Disconnecting socket...");
      socket.disconnect();
    }
  },
  joinGroup({ userId, groupId }) {
    console.log("Joining group", groupId, "as", userId);
    socket.emit("join_group", {
      user_id: userId,
      chat_group_id: groupId,
    });
  },

  leaveGroup({ userId, groupId }) {
    console.log("Leaving group", groupId, "as", userId);
    socket.emit("leave_group", {
      user_id: userId,
      chat_group_id: groupId,
    });
  },

  joinAllGroups({ userId }) {
    console.log("Joining all groups for user", userId);
    socket.emit("join_all_groups", { user_id: userId });
  },

  load_older_messages({ chat_group_id, beforeMessageId, limit = 20 }) {
    console.log("Loading older messages for group", chat_group_id);
    socket.emit("load_older_messages", {
      chat_group_id,
      cursor: beforeMessageId,
      limit,
    });
  },

  onLoadingMessages(callback) {
    socket.on("older_messages", callback);
  },

  offLoadingMessages(callback) {
    socket.off("older_messages", callback);
  },
  onNewMessage(callback) {
    socket.on("new_message", callback);
  },
  offNewMessage(callback) {
    socket.off("new_message", callback);
  },
  onUnreadMessages(callback) {
    socket.on("unread_messages", callback);
  },
  offUnreadMessages(callback) {
    socket.off("unread_messages", callback);
  },
  markRead({ groupId, lastMessageId, userId }) {
    socket.emit("mark_read", {
      chat_group_id: groupId,
      last_message_id: lastMessageId,
      user_id: userId,
    });
  },
  sendMessage({ groupId, content, senderId }) {
    console.log("Sending message", { groupId, content, senderId });
    socket.emit("send_message", {
      chat_group_id: groupId,
      content,
      sender_id: senderId,
    });
  },

  // For chatting with event owner (works for both Users and Admins)
  async startPrivateChatWithOwner({ senderId, eventId }) {
    try {
      console.log(
        "Starting chat with owner for event:",
        eventId,
        "by user:",
        senderId
      );

      const response = await api.post("/chat/chatWithOwner", {
        sender_id: senderId,
        receiver_id: eventId, // Backend will find owner from event ID
      });

      console.log("Chat created successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error starting private chat with owner:", error);

      if (error.response) {
        throw new Error(error.response.data.message || "Failed to create chat");
      } else if (error.request) {
        throw new Error(
          "No response from server. Please check your connection."
        );
      } else {
        throw new Error("Failed to create chat request");
      }
    }
  },

  // Get inbox for current user
  async getUserInbox(userId) {
    try {
      const response = await api.get(`/chat/inbox/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching inbox:", error);
      throw error;
    }
  },

  // Create or get private chat between two users (e.g., Admin and User)
  async startPrivateChat({ senderId, receiverId }) {
    try {
      console.log(
        "Starting private chat between:",
        senderId,
        "and",
        receiverId
      );

      const response = await api.post("/chat/private", {
        sender_id: senderId,
        receiver_id: receiverId,
      });

      console.log(
        "Private chat created/retrieved successfully:",
        response.data
      );
      return response.data;
    } catch (error) {
      console.error("Error starting private chat:", error);

      if (error.response) {
        throw new Error(error.response.data.message || "Failed to create chat");
      } else if (error.request) {
        throw new Error(
          "No response from server. Please check your connection."
        );
      } else {
        throw new Error("Failed to create chat request");
      }
    }
  },
};
export default chatService;
