import React, { useState } from 'react';
const AdminEventList = ({ events, activeView, onRejectClick, onViewDetails }) => {
    const title = activeView === 'pending' ? 'Events Pending for Approval' :
        activeView === 'approved' ? 'Approved Events' : 'Rejected Events';
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">{title}</h2>
            <div className="space-y-4">
                {events.length > 0 ? events.map(event => (
                    <div key={event.eventId} className="flex flex-col md:flex-row justify-between items-center p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="w-full md:w-1/3">
                            <h3 className="font-bold text-gray-900">{event.eventName}</h3>
                            <p className="text-xs text-gray-500">{event.category} • {event.location}</p>
                        </div>
                        <div className="w-full md:w-1/3 text-sm text-gray-600">
                            Date: {event.eventDate}
                        </div>
                        {activeView === 'pending' && (
                            <div className="w-full md:w-auto mt-2 md:mt-0 flex gap-2">
                                <button
                                    onClick={() => onRejectClick(event)}
                                    className="px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                                >
                                    Reject
                                </button>
                                <button
                                    onClick={() => onViewDetails(event)}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors w-full md:w-auto"
                                >
                                    Event Details
                                </button>
                            </div>
                        )}
                        {(activeView === 'approved' || activeView === 'rejected') && (
                            <div className="w-full md:w-auto mt-2 md:mt-0">
                                {event.description && (
                                    <p className="text-sm text-gray-600 line-clamp-1">{event.description}</p>
                                )}
                                {activeView === 'rejected' && event.rejectionReason && (
                                    <p className="text-sm text-red-600 mt-1"><strong>Reason:</strong> {event.rejectionReason}</p>
                                )}
                            </div>
                        )}
                    </div>
                )) : (
                    <div className="text-center text-gray-500 py-4">No matching events found.</div>
                )}
            </div>
        </div>
    );
};
export default AdminEventList;
