import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaCalendarAlt, FaTag, FaEuroSign, FaRegClock, FaTicketAlt, FaEdit, FaTrash } from 'react-icons/fa';
import { formatEventDate, formatEventTime } from '../utils/dateUtils';
import { resolveImageUrl } from '../utils/imageUtils';

const EventCard = ({ event, organizerMode = false, onEdit, onDelete }) => {
    // Determine price display
    const priceDisplay = event.price && Number(event.price) > 0
        ? `€${Number(event.price).toFixed(2)}`
        : 'Free';

    const categoryName = event.Category?.name || (event.category ? event.category : 'Event');

    const statusColors = {
        Approved: 'bg-emerald-500/80',
        Disapproved: 'bg-red-500/80',
        Pending: 'bg-amber-400/80',
        Ongoing: 'bg-blue-500/80',
        Ended: 'bg-gray-500/80',
        Cancelled: 'bg-slate-700/80',
    };

    return (
        <div className="group relative bg-white rounded-[2rem] overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_-5px_rgba(0,0,0,0.1)] hover:-translate-y-2 shadow-[0_10px_30px_rgba(0,0,0,0.04)] h-full flex flex-col border border-transparent hover:border-emerald-50">
            <Link to={`/event/${event.eventId}`} className="absolute inset-0 z-10" aria-label={`View details for ${event.title}`} />

            {/* Image Container */}
            <div className={`relative ${organizerMode ? 'h-56' : 'h-64'} overflow-hidden bg-gray-100`}>
                {event.event_banner || event.eventThumbnail ? (
                    <img
                        src={resolveImageUrl(event.event_banner) || resolveImageUrl(event.eventThumbnail)}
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
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                    <div className="bg-white/90 backdrop-blur-md text-emerald-800 px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-2">
                        <FaTag size={10} className="text-emerald-600" />
                        {categoryName}
                    </div>

                    {organizerMode ? (
                        <div className={`px-4 py-2 rounded-2xl shadow-sm text-xs font-bold text-white backdrop-blur-md ${event.status === 'Pending' && event.disapprovalReason
                            ? 'bg-orange-500/80'
                            : (statusColors[event.status] || 'bg-gray-400/80')
                            }`}>
                            {event.status === 'Pending' && event.disapprovalReason ? 'Changes Requested' : event.status}
                        </div>
                    ) : (
                        <div className={`px-4 py-2 rounded-2xl shadow-sm text-xs font-bold flex items-center gap-1 backdrop-blur-md ${Number(event.price) > 0 ? 'bg-white/90 text-gray-900' : 'bg-emerald-500/90 text-white'}`}>
                            {Number(event.price) > 0 ? <FaEuroSign size={10} /> : <FaTicketAlt size={10} />}
                            {priceDisplay}
                        </div>
                    )}
                </div>

                {/* Organizer Specific Status Messages */}
                {organizerMode && (event.status === 'Disapproved' || event.status === 'Pending') && event.disapprovalReason && (
                    <div className="absolute bottom-4 left-4 right-4">
                        <div className="bg-red-500/70 backdrop-blur-md text-white text-[11px] px-3 py-2 rounded-xl border border-red-400/30 shadow-sm leading-tight">
                            <span className="font-bold uppercase opacity-90 text-[10px] block mb-0.5">Reason:</span>
                            {event.disapprovalReason}
                        </div>
                    </div>
                )}


                {/* Bottom Info on Image (Only for non-organizer mode to keep layout clean) */}
                {!organizerMode && (
                    <div className="absolute bottom-4 left-4 right-4 text-white">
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
                )}
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow relative">
                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 leading-tight group-hover:text-emerald-700 transition-colors">
                    {event.title || event.eventName}
                </h3>

                {/* Organizer Mode Details */}
                {organizerMode && (
                    <div className="flex items-center gap-4 text-xs font-medium text-gray-500 mb-4">
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg">
                            <FaCalendarAlt className="text-emerald-500" />
                            {formatEventDate(event.eventDate || event.event_date)}
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg">
                            <FaMapMarkerAlt className="text-emerald-500" />
                            <span className="truncate max-w-[120px]">{event.location}</span>
                        </div>
                    </div>
                )}


                {/* Description Excerpt */}
                {event.description && (
                    <p className="text-gray-500 text-sm mb-6 line-clamp-2 flex-grow leading-relaxed">
                        {event.description}
                    </p>
                )}

                {/* Footer Info / Actions */}
                <div className="mt-auto pt-4 border-t border-gray-100">
                    {organizerMode ? (
                        <div className="flex items-center justify-between z-10 relative pt-2">
                            <div className="flex items-center gap-2 text-sm text-gray-500 max-w-[60%]">
                                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 text-emerald-600">
                                    <FaMapMarkerAlt size={14} />
                                </div>
                                <span className="truncate font-medium">{event.location || 'Online Event'}</span>
                            </div>

                            <div className="flex gap-2">
                                {event.status !== 'Approved' && event.status !== 'Ended' && (
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            onEdit(event);
                                        }}
                                        className="w-10 h-10 cursor-pointer text-gray-400 bg-gray-50 hover:bg-emerald-50 hover:text-emerald-600 rounded-full flex items-center justify-center transition-all shadow-sm hover:shadow"
                                        title="Edit Event"
                                    >
                                        <FaEdit size={16} />
                                    </button>
                                )}
                                {event.status !== 'Ended' && (
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            onDelete(event.eventId);
                                        }}
                                        className="w-10 h-10 cursor-pointer text-gray-400 bg-gray-50 hover:bg-red-50 hover:text-red-500 rounded-full flex items-center justify-center transition-all shadow-sm hover:shadow"
                                        title="Delete Event"
                                    >
                                        <FaTrash size={16} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between">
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
                    )}
                </div>
            </div>
        </div>
    );
};

export default EventCard;
