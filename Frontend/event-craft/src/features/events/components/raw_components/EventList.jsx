import React from 'react'
import EventCard from './EventCard';

export default function EventList({ events, onOpenChat }) {
  return (
    <div className="space-y-3">
      {events.map((event) => (
        <EventCard
          key={event.eventId}
          event={event}
          onOpenChat={onOpenChat}
        />
      ))}
    </div>
  );
}


