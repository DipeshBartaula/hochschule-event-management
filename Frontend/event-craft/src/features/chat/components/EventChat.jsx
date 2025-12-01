import React, { useEffect, useState } from 'react'
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import chatService from '../api/chatService';

export default function EventChat({ eventId }) {
  const [messages, setMessages] = useState([]);
  const currentUserName = "You"; // later from auth

  useEffect(() => {
    // when eventId changes, load that event's messages
    const initial = chatService.getMessagesByEventId(eventId);
    setMessages(initial);
  }, [eventId]);

  const handleSend = (text) => {
    const newMessage = chatService.addMessage({
      eventId,
      userName: currentUserName,
      text,
    });
    setMessages((prev) => [...prev, newMessage]);
  };

  return (
    <div className="flex h-full flex-col rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <div className="mb-2 text-sm font-semibold text-gray-700">
        Event Group Chat (event #{eventId})
      </div>

      <MessageList messages={messages} currentUserName={currentUserName} />
      <MessageInput onSend={handleSend} />
    </div>
  );
}
