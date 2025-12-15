import React from 'react';
import { FaUsers } from 'react-icons/fa';

const EventListView = ({ events, onSelectEvent, selectedEventId }) => {
    if (!events || events.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8">
                <FaUsers size={48} className="mb-4 text-gray-300" />
                <p className="text-center">No events available</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {events.map((event) => (
                <button
                    key={event.id}
                    onClick={() => onSelectEvent(event)}
                    className={`w-full text-left cursor-pointer p-4 rounded-lg border transition-colors ${
                        selectedEventId === event.id
                            ? 'bg-green-50 border-green-500'
                            : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                >
                    <h3 className="font-semibold text-gray-900 mb-1">
                        {event.eventName}
                    </h3>
                    <p className="text-sm text-gray-500">
                        {event.location} • {event.eventDate}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                        <FaUsers className="text-gray-400" size={14} />
                        <span className="text-xs text-gray-500">Group Chat</span>
                    </div>
                </button>
            ))}
        </div>
    );
};

export default EventListView;