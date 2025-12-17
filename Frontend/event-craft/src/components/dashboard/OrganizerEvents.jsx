import React from 'react';
import { Link } from 'react-router-dom';
import { FaPlusCircle, FaEllipsisV, FaCalendarAlt, FaEdit, FaTrash } from 'react-icons/fa';
const OrganizerEvents = ({ events, onCreateClick, onEditClick, onDeleteClick, statusFilter, setStatusFilter }) => {
    const statusColors = {
        Approved: 'bg-emerald-500',
        Disapproved: 'bg-red-500',
        Pending: 'bg-amber-400',
        Ended: 'bg-gray-500',
        Cancelled: 'bg-slate-700',
    };
    const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';
    const DEFAULT_BANNER = `${FILE_BASE}/event-banner/default-event-banner.svg`;

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">My Events</h2>
                <div className="flex items-center gap-3">
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value || '')}
                        className="border cursor-pointer rounded-lg px-3 py-1 text-sm"
                    >
                        <option value="">All</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Disapproved">Disapproved</option>
                        <option value="Ended">Ended</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                    <button
                        onClick={onCreateClick}
                        className="bg-black cursor-pointer text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors flex items-center gap-2"
                    >
                        <FaPlusCircle /> Create New
                    </button>
                </div>
            </div>
            {console.log("Events: ", events)}
            {events.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                    <p className="text-gray-500 font-medium">
                        No events found in this section.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event) => (
                        <div key={event.eventId} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group">
                            <Link to={`/event/${event.eventId}`} className="block">
                                <div className="h-48 overflow-hidden relative">
                                    <img
                                        src={event.eventThumbnail || DEFAULT_BANNER}
                                        alt={event.eventName}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => {
                                            if (e?.currentTarget?.src && e.currentTarget.src.includes('default-event-banner.svg')) return;
                                            e.currentTarget.src = DEFAULT_BANNER;
                                        }}
                                    />
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold">
                                        {event.category}
                                    </div>
                                    <div
                                        className={`absolute top-3 left-3 px-2 py-1 rounded-md text-xs font-semibold text-white ${statusColors[event.status] || 'bg-gray-400'}`}
                                    >
                                        {event.status}
                                    </div>
                                    {(event.status === 'Disapproved' || event.status === 'Pending') && event.disapprovalReason && (
                                        <div className="absolute bottom-3 left-3 right-3 bg-red-50 text-red-700 text-[11px] px-2 py-1 rounded-md shadow-sm">
                                            Reason: {event.disapprovalReason}
                                        </div>
                                    )}
                                </div>
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-lg line-clamp-1">{event.eventName}</h3>
                                        <div className="relative">
                                            <button className="text-gray-400 cursor-pointer hover:text-black" onClick={(e) => e.preventDefault()}><FaEllipsisV /></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                                        <FaCalendarAlt size={12} />
                                        <span>{event.eventDate}</span>
                                        <span className="mx-1">•</span>
                                        <span>{event.location}</span>
                                    </div>
                                </div>
                            </Link>
                            <div className="px-5 pb-5">
                                <div className="flex gap-2 pt-4 border-t border-gray-100">
                                    <button
                                        onClick={() => onEditClick(event)}
                                        className="flex-1 py-2 cursor-pointer text-sm font-bold text-gray-700 hover:bg-gray-50 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <FaEdit /> Edit
                                    </button>
                                    <button
                                        onClick={() => onDeleteClick(event.eventId)}
                                        className="flex-1 py-2 cursor-pointer text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <FaTrash /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </>
    );
};
export default OrganizerEvents;
