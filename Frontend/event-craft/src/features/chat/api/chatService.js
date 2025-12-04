import { socket } from "../../../lib/socket";

const chatService = {
  connect() {
    if (!socket.connected) {
      console.log("Connecting socket...");
      socket.connect();
    }
  },

  joinGroup({ userId, groupId }) {
    console.log("Joining group", groupId, "as", userId);
    socket.emit("join_group", {
      user_id: userId,
      chat_group_id: groupId,
    });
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
};

export default chatService;

