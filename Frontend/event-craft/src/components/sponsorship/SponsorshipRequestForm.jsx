import React, { useState } from 'react';

const SponsorshipRequestForm = ({ onSubmit, events, onCancel }) => {
    const [formData, setFormData] = useState({
        eventId: '',
        reason: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.eventId) return;

        const selectedEvent = events.find(e => e.id.toString() === formData.eventId);
        onSubmit({
            ...formData,
            eventName: selectedEvent?.title || 'Unknown Event'
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Event</label>
                <select
                    value={formData.eventId}
                    onChange={(e) => setFormData({ ...formData, eventId: e.target.value })}
                    required
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    <option value="">-- Choose an event --</option>
                    {events.map(event => (
                        <option key={event.id} value={event.id}>{event.title}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason for Sponsorship</label>
                <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                    rows="3"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Why should this event be sponsored? (e.g., High expected turnout, charity event...)"
                />
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 py-2.5 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={!formData.eventId}
                    className="flex-1 py-2.5 px-4 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Submit Request
                </button>
            </div>
        </form>
    );
};

export default SponsorshipRequestForm;
