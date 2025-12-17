import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaCalendarAlt, FaTag, FaEuroSign, FaRegClock } from 'react-icons/fa';
import { formatEventDate, formatEventTime } from '../utils/dateUtils';

const EventCard = ({ event }) => {
    // Determine price display
    const priceDisplay = event.price && Number(event.price) > 0
        ? `€${Number(event.price).toFixed(2)}`
        : 'Free';

    return (
        <div className="group relative bg-white rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] hover:-translate-y-1 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-full flex flex-col border border-gray-100 hover:border-emerald-100">
            <Link to={`/event/${event.eventId}`} className="absolute inset-0 z-10" aria-label={`View details for ${event.title}`} />

            {/* Image Container */}
            <div className="relative h-56 overflow-hidden bg-gray-100">
                {event.event_banner || event.eventThumbnail ? (
                    <img
                        src={event.event_banner || event.eventThumbnail}
                        alt={event.title || event.eventName}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
                        <FaCalendarAlt size={48} className="mb-2 opacity-20" />
                        <span className="text-sm font-medium opacity-40">No Image Available</span>
                    </div>
                )}

                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-60" />

                {/* Price Badge */}
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm text-sm font-bold text-gray-900 flex items-center gap-1 z-20">
                    {Number(event.price) > 0 ? <FaEuroSign size={10} /> : null}
                    {priceDisplay}
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4 bg-emerald-600/90 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm z-20">
                    {event.Category?.name || 'Event'}
                </div>
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow">
                {/* Date & Time Row */}
                <div className="flex items-center gap-4 text-xs font-semibold text-emerald-600 mb-3 uppercase tracking-wide">
                    <div className="flex items-center gap-1.5">
                        <FaCalendarAlt />
                        {formatEventDate(event.event_date)}
                    </div>
                    {event.event_start_time && (
                        <div className="flex items-center gap-1.5 text-gray-400">
                            <FaRegClock />
                            {formatEventTime(event.event_start_time)}
                        </div>
                    )}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-emerald-600 transition-colors">
                    {event.title || event.eventName}
                </h3>

                {/* Description Excerpt */}
                {event.description && (
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-grow">
                        {event.description}
                    </p>
                )}

                {/* Footer Info */}
                <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-1.5 truncate max-w-[70%]">
                        <FaMapMarkerAlt className="text-emerald-500 flex-shrink-0" />
                        <span className="truncate">{event.location || 'Online Event'}</span>
                    </div>

                    {/* Optional: Add "Spots Left" or similar if data exists */}
                    {event.max_participants && (
                        <div className="text-xs font-medium bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md">
                            {event.max_participants} Spots
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EventCard;
