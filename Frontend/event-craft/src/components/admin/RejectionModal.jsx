import React, { useState } from 'react';
const RejectionModal = ({ event, onConfirm, onCancel }) => {
    const [reason, setReason] = useState('');
    if (!event) return null;
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">Events Rejection</h2>
            <div className="border border-gray-200 rounded-2xl p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-1/3">
                        <img
                            src={event.eventThumbnail || "https://images.unsplash.com/photo-1579952363873-27f3bade9f55"}
                            alt="Event"
                            className="w-full h-40 object-cover rounded-xl"
                        />
                    </div>
                    <div className="w-full md:w-2/3 space-y-2">
                        <h3 className="text-xl font-bold text-gray-900">Event: {event.eventName}</h3>
                        <p className="text-lg font-bold text-gray-700">Date: <span className="font-normal">{event.eventDate}</span></p>
                        <p className="text-lg font-bold text-gray-700">Location: <span className="font-normal">{event.location}</span></p>
                    </div>
                </div>
            </div>
            <div className="mb-8">
                <label className="block text-lg font-normal text-gray-900 mb-2">Reason for rejection:</label>
                <textarea
                    className="w-full h-32 p-4 border border-gray-400 rounded-none focus:border-black outline-none resize-none"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter the reason why this event is being rejected..."
                ></textarea>
            </div>
            <div className="flex justify-between gap-4">
                <button
                    onClick={() => onConfirm(event.eventId, reason)}
                    className="px-8 py-3 bg-red-600 text-white border border-red-600 text-lg font-medium hover:bg-red-700 transition-colors rounded-lg"
                >
                    Reject Event
                </button>
                <button
                    onClick={onCancel}
                    className="px-8 py-3 bg-white border border-black text-black text-lg font-medium hover:bg-gray-50 transition-colors rounded-lg"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
};
export default RejectionModal;
