import React from 'react';
import { Link } from 'react-router-dom';

const EventCard = ({ event }) => {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col h-full relative group">
            <Link to={`/event/${event.eventId}`} className="absolute inset-0 z-10 select-none"></Link>

            {/* Image Placeholder or Actual Image */}
            <div className="h-48 bg-gray-200 relative pointer-events-none">
                {event.eventThumbnail ? (
                    <img src={event.eventThumbnail} alt={event.eventName} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                        No Image
                    </div>
                )}
            </div>

            <div className="p-6 flex flex-col flex-grow text-center pointer-events-none">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{event.eventName}</h3>
                <p className="text-sm text-gray-500 uppercase tracking-wide">{event.category} Category</p>
            </div>
        </div>
    );
};

export default EventCard;
