import { useEffect, useState } from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import chatService from "../api/chatService";
import eventService from "../../events/api/eventService";
import apiService from "../../../services/api"; 

function mapServerMessage(msg) {
  return {
    id: msg.message_id ?? msg.chatId ?? msg.id,
    eventId: msg.chat_group_id ?? msg.eventId,
    senderId: msg.sender_id,
    senderName: msg.sender_name ?? "User",
    text: msg.content ?? msg.text,
    createdAt: msg.created_at ?? msg.timestamp,
  };
}

export default function EventChat({ eventId, userId, userName }) {
  const [messages, setMessages] = useState([]);
  const currentUserId = userId;
  const currentUserName = userName;
  // const event = eventService.getEventById(eventId);
  const event = apiService.getEventById(eventId); 

  useEffect(() => {
    if (!eventId || !currentUserId) return;

    chatService.connect();
    chatService.joinGroup({ userId: currentUserId, groupId: eventId });

    // clear previous messages
    setMessages([]);

    const handleNew = (raw) => {
      console.log("NEW_MESSAGE raw from server:", raw);
      const msg = mapServerMessage(raw);
      console.log("Mapped:", msg);
      setMessages((prev) => [...(prev || []), msg]);
    };

    const handleUnread = (data) => {
      console.log("UNREAD_MESSAGES raw:", data);
      const list = Array.isArray(data) ? data : [];
      const mapped = list.map((m) => {
        const mm = mapServerMessage(m);
        console.log("Mapped unread:", mm);
        return mm;
      });
      setMessages((prev) => [...mapped, ...(prev || [])]);

      if (list.length > 0) {
        const last = list[list.length - 1];
        chatService.markRead({
          groupId: eventId,
          lastMessageId: last.message_id,
          userId: currentUserId,
        });
      }
    };

    chatService.onNewMessage(handleNew);
    chatService.onUnreadMessages(handleUnread);

    return () => {
      chatService.offNewMessage(handleNew);
      chatService.offUnreadMessages(handleUnread);
    };
  }, [eventId, currentUserId]);

  const handleSend = (text) => {
    // send to server
    chatService.sendMessage({
      groupId: eventId,
      content: text,
      senderId: currentUserId,
    });

    setMessages((prev) => [
      ...(prev || []),
      {
        id: Date.now(),
        eventId,
        senderId: currentUserId,
        senderName: currentUserName,
        text,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            {event ? event.eventName : `Event Group Chat`}
          </div>
          {event && (
            <div className="text-[11px] text-slate-500">
              {event.eventCategoryName} • {event.eventDate}
            </div>
          )}
        </div>
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
          Group chat
        </span>
      </div>

      <div className="flex-1 bg-slate-50 px-4 py-3 overflow-y-auto">
        <MessageList messages={messages} currentUserId={currentUserId} />
      </div>

      <div className="border-t border-slate-200 bg-white px-3 py-2">
        <MessageInput onSend={handleSend} />
      </div>
    </div>
  );
}

