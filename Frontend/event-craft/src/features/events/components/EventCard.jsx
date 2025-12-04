import React from 'react'

export default function EventCard({ event, onOpenChat }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="absolute left-0 top-0 h-full w-1 bg-emerald-500" />
      <div className="ml-1 px-3 py-3 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-semibold text-slate-900">
            {event.eventName}
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
            {event.eventCategoryName}
          </span>
        </div>
        <div className="text-xs text-slate-500">{event.eventDate}</div>
        <button
          className="mt-2 inline-flex items-center justify-center rounded-full bg-emerald-500 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-600"
          onClick={() => onOpenChat && onOpenChat(event.eventId)}
        >
          Group Chat
        </button>
      </div>
    </div>
  );
}
