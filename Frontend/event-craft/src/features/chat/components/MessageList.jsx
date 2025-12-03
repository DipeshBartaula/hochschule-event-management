import React from "react";
export default function MessageList({ messages, currentUserId }) {
  const safeMessages = Array.isArray(messages) ? messages : [];

  return (

    <div className="space-y-2">
      {safeMessages.map((m, index) => {
        const isMe = m.senderId === currentUserId;
        const key = `${m.id ?? "noid"}-${index}`;

        return (
          <div
            key={key}
            className={`flex items-end gap-2 ${isMe ? "justify-end" : "justify-start"
              }`}
          >
            {!isMe && (
              <div className="h-7 w-7 flex items-center justify-center rounded-full bg-emerald-500 text-[10px] font-semibold text-white">
                {m.senderName?.[0] ?? "U"}
              </div>
            )}

            <div className="max-w-[70%]">
              <div
                className={`rounded-2xl px-3 py-2 text-sm shadow-sm ${isMe
                    ? "bg-emerald-500 text-white rounded-br-sm"
                    : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm"
                  }`}
              >
                <div className="text-[10px] font-semibold opacity-80 mb-0.5">
                  {m.senderName}
                </div>
                <div>{m.text}</div>
              </div>
              <div
                className={`mt-0.5 text-[10px] text-slate-400 ${isMe ? "text-right" : "text-left"
                  }`}
              >
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

