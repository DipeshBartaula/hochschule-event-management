import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaCalendarAlt, FaTag, FaEuroSign, FaRegClock, FaTicketAlt } from 'react-icons/fa';
import { formatEventDate, formatEventTime } from '../utils/dateUtils';

const EventCard = ({ event }) => {
    // Determine price display
    const priceDisplay = event.price && Number(event.price) > 0
        ? `€${Number(event.price).toFixed(2)}`
        : 'Free';

    const categoryName = event.Category?.name || (event.category ? event.category : 'Event');

    return (
        <div className="group relative bg-white rounded-[2rem] overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_-5px_rgba(0,0,0,0.1)] hover:-translate-y-2 shadow-[0_10px_30px_rgba(0,0,0,0.04)] h-full flex flex-col border border-transparent hover:border-emerald-50">
            <Link to={`/event/${event.eventId}`} className="absolute inset-0 z-10" aria-label={`View details for ${event.title}`} />

            {/* Image Container */}
            <div className="relative h-64 overflow-hidden bg-gray-100">
                {event.event_banner || event.eventThumbnail ? (
                    <img
                        src={event.event_banner || event.eventThumbnail}
                        alt={event.title || event.eventName}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
                        <FaCalendarAlt size={48} className="mb-2 opacity-20" />
                        <span className="text-sm font-medium opacity-40">No Image Available</span>
                    </div>
                )}

                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-20">
                    <div className="bg-white/90 backdrop-blur-md text-emerald-800 px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-2">
                        <FaTag size={10} className="text-emerald-600" />
                        {categoryName}
                    </div>

                    <div className={`px-4 py-2 rounded-2xl shadow-sm text-xs font-bold flex items-center gap-1 backdrop-blur-md ${Number(event.price) > 0 ? 'bg-white/90 text-gray-900' : 'bg-emerald-500/90 text-white'}`}>
                        {Number(event.price) > 0 ? <FaEuroSign size={10} /> : <FaTicketAlt size={10} />}
                        {priceDisplay}
                    </div>
                </div>

                {/* Bottom Info on Image */}
                <div className="absolute bottom-4 left-4 right-4 z-20 text-white">
                    <div className="flex items-center gap-4 text-xs font-medium mb-1 opacity-90">
                        <div className="flex items-center gap-1.5 bg-black/30 px-2 py-1 rounded-lg backdrop-blur-sm">
                            <FaCalendarAlt className="text-emerald-400" />
                            {formatEventDate(event.event_date)}
                        </div>
                        {event.event_start_time && (
                            <div className="flex items-center gap-1.5 bg-black/30 px-2 py-1 rounded-lg backdrop-blur-sm">
                                <FaRegClock className="text-emerald-400" />
                                {formatEventTime(event.event_start_time)}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow relative">
                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 leading-tight group-hover:text-emerald-700 transition-colors">
                    {event.title || event.eventName}
                </h3>

                {/* Description Excerpt */}
                {event.description && (
                    <p className="text-gray-500 text-sm mb-6 line-clamp-2 flex-grow leading-relaxed">
                        {event.description}
                    </p>
                )}

                {/* Footer Info */}
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-sm text-gray-500 max-w-[65%]">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 text-emerald-600">
                            <FaMapMarkerAlt size={14} />
                        </div>
                        <span className="truncate font-medium">{event.location || 'Online Event'}</span>
                    </div>

                    {/* Action Hint */}
                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 group-hover:scale-110 shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventCard;
