import React, { useState } from 'react'
import EventList from '../components/EventList';
import EventChat from '../../chat/components/EventChat';
import eventService from '../api/eventService';

export default function EventsWithChat() {
  const events = eventService.getEvents();
  const [selectedEventId, setSelectedEventId] = useState(null);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left: Events */}
      <div className="w-full max-w-sm border-r border-gray-200 bg-white p-4">
        <h1 className="mb-4 text-lg font-semibold text-gray-800">
          EventCraft – Events
        </h1>
        <EventList
          events={events}
          onOpenChat={(eventId) => setSelectedEventId(eventId)}
        />
      </div>

      {/* Right: Chat */}
      <div className="flex-1 p-4">
        {selectedEventId ? (
          <EventChat eventId={selectedEventId} />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400 text-sm">
            Select an event to open the group chat.
          </div>
        )}
      </div>
    </div>
  );
}
