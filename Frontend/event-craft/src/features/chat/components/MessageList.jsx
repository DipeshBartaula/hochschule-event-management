import React from 'react'

export default function MessageList({ messages, currentUserName }) {
  return (
    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
      {messages.map((m) => {
        const isMe = m.userName === currentUserName;
        return (
          <div
            key={m.id}
            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                isMe
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <div className="text-[10px] font-semibold opacity-70">
                {m.userName}
              </div>
              <div>{m.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

