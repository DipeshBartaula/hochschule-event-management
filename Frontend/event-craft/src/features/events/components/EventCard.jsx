import React from 'react'

export default function EventCard({ event, onOpenChat }) {
  return (
    <div className="border border-gray-200 rounded-lg p-3 shadow-sm flex flex-col gap-1">
      <div className="font-semibold text-gray-800">{event.name}</div>
      <div className="text-xs text-gray-500">{event.date}</div>
      <button
        className="mt-2 inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
        onClick={() => onOpenChat(event.id)}
      >
        Group Chat
      </button>
    </div>
  );
}
