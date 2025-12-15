import React from 'react';
import { Link } from 'react-router-dom';
import { FaPlusCircle, FaEllipsisV, FaCalendarAlt, FaEdit, FaTrash } from 'react-icons/fa';
const OrganizerEvents = ({ events, onCreateClick, onEditClick, onDeleteClick, statusFilter, setStatusFilter }) => {
    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">My Events</h2>
                <div className="flex items-center gap-3">
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value || '')}
                        className="border rounded-lg px-3 py-1 text-sm"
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
                        className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors flex items-center gap-2"
                    >
                        <FaPlusCircle /> Create New
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                    <div key={event.eventId} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group">
                        <Link to={`/event/${event.eventId}`} className="block">
                            <div className="h-48 overflow-hidden relative">
                                <img src={event.eventThumbnail} alt={event.eventName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold">
                                    {event.category}
                                </div>
                            </div>
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg line-clamp-1">{event.eventName}</h3>
                                    <div className="relative">
                                        <button className="text-gray-400 hover:text-black" onClick={(e) => e.preventDefault()}><FaEllipsisV /></button>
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
                                    className="flex-1 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                >
                                    <FaEdit /> Edit
                                </button>
                                <button
                                    onClick={() => onDeleteClick(event.eventId)}
                                    className="flex-1 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                >
                                    <FaTrash /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};
export default OrganizerEvents;
