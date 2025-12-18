import React from "react";
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUser, FaComments, FaEdit } from "react-icons/fa";
import { formatEventDate, formatEventTime } from "../../utils/dateUtils";
import { getAvatarColorByRole } from "../../utils/userUtils";
import { resolveImageUrl } from "../../utils/imageUtils";

/**
 * Reusable Event Card Component for Admin Pages
 * @param {Object} event - Event object
 * @param {Function} onPrimaryAction - Primary action handler (e.g., Review, View Details)
 * @param {Function} onSecondaryAction - Secondary action handler (optional)
 * @param {Function} onChatAction - Chat action handler (optional)
 * @param {string} primaryActionLabel - Label for primary button
 * @param {string} secondaryActionLabel - Label for secondary button (optional)
 * @param {string} statusBadge - Status badge config {label, color}
 * @param {string} borderColor - Left border color (e.g., 'bg-blue-500')
 */
export default function EventCard({
    event,
    onPrimaryAction,
    onSecondaryAction,
    onChatAction,
    primaryActionLabel = "View",
    secondaryActionLabel,
    statusBadge,
    borderColor = "bg-blue-500",
    showFeedback = false,
}) {
    const IMAGE_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://gdsd-project-group-3.onrender.com/';

    // Map frontend field names to backend field names
    const fieldNameMap = {
        'title': 'eventTitle',
        'description': 'eventDescription',
        'event_date': 'eventDate',
        'event_start_time': 'eventStartTime',
        'event_end_time': 'eventEndTime',
        'location': 'eventLocation',
        'event_banner': 'eventBanner',
        'category_id': 'eventCategory',
    };

    // Helper function to check if a field was changed
    const isFieldChanged = (fieldName) => {
        // Backend sends owner_change_fields as an object with a fields array
        const changedFields = event.owner_change_fields?.fields;
        if (!changedFields || !Array.isArray(changedFields)) {
            return false;
        }
        // Map the frontend field name to backend field name
        const backendFieldName = fieldNameMap[fieldName] || fieldName;
        return changedFields.includes(backendFieldName);
    };

    // Helper function to get highlight classes for changed fields
    const getHighlightClasses = (fieldName) => {
        return isFieldChanged(fieldName)
            ? "bg-yellow-50 border border-yellow-300 rounded px-2 py-1"
            : "";
    };

    // Get total count of changed fields
    const changedFieldsCount = event.owner_change_fields?.fields?.length || 0;

    return (
        <div className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
            <div className={`absolute left-0 top-0 h-full w-1 ${borderColor}`} />
            <div className="ml-1 p-4 flex items-center gap-4">
                <img
                    src={resolveImageUrl(event.eventThumbnail) || resolveImageUrl(event.event_banner) || "/placeholder-event.jpg"}
                    alt={event.title}
                    className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <div className={`text-lg font-semibold text-slate-900 ${getHighlightClasses('title')}`}>
                            {event.title}
                            {isFieldChanged('title') && (
                                <FaEdit className="inline ml-2 text-yellow-600 text-sm" title="This field was changed" />
                            )}
                        </div>
                        {statusBadge && (
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge.color}`}>
                                {statusBadge.label}
                            </span>
                        )}
                    </div>

                    {/* Date, Time, Location */}
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 mb-2">
                        <div className={`flex items-center gap-1 ${getHighlightClasses('event_date')}`}>
                            <FaCalendarAlt className="text-slate-400" />
                            <span>{formatEventDate(event.event_date)}</span>
                            {isFieldChanged('event_date') && (
                                <FaEdit className="ml-1 text-yellow-600 text-xs" title="This field was changed" />
                            )}
                        </div>
                        <div className={`flex items-center gap-1 ${getHighlightClasses('event_start_time')}`}>
                            <FaClock className="text-slate-400" />
                            <span>{formatEventTime(event.event_start_time)}</span>
                            {isFieldChanged('event_start_time') && (
                                <FaEdit className="ml-1 text-yellow-600 text-xs" title="This field was changed" />
                            )}
                        </div>
                        <div className={`flex items-center gap-1 ${getHighlightClasses('location')}`}>
                            <FaMapMarkerAlt className="text-slate-400" />
                            <span>{event.location}</span>
                            {isFieldChanged('location') && (
                                <FaEdit className="ml-1 text-yellow-600 text-xs" title="This field was changed" />
                            )}
                        </div>
                    </div>

                    {/* Organizer */}
                    {event.User && (
                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                            <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${getAvatarColorByRole(event.User.role || 'EventOwner')} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0`}>
                                {event.User.full_name?.charAt(0)?.toUpperCase() || 'O'}
                            </div>
                            <FaUser className="text-slate-400" />
                            <span>{event.User.full_name}</span>
                        </div>
                    )}

                    {/* Description */}
                    <div className={`text-sm text-slate-600 line-clamp-2 mb-2 ${getHighlightClasses('description')}`}>
                        {event.description}
                        {isFieldChanged('description') && (
                            <FaEdit className="inline ml-2 text-yellow-600 text-xs" title="This field was changed" />
                        )}
                    </div>

                    {/* Changed Fields Indicator */}
                    {changedFieldsCount > 0 && (
                        <div className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-2 py-1 mb-2 inline-flex items-center gap-1">
                            <FaEdit />
                            <span>{changedFieldsCount} field{changedFieldsCount !== 1 ? 's' : ''} updated by owner</span>
                        </div>
                    )}

                    {/* Feedback/Reason (for changes requested or rejected) */}
                    {showFeedback && event.disapproval_reason && (
                        <div className={`text-sm p-3 rounded-lg ${statusBadge?.label === 'CHANGES REQUESTED'
                            ? 'text-orange-700 bg-orange-50'
                            : 'text-red-700 bg-red-50'
                            }`}>
                            <strong>{statusBadge?.label === 'CHANGES REQUESTED' ? 'Changes Requested:' : 'Rejection Reason:'}</strong> {event.disapproval_reason}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                    <button
                        onClick={() => onPrimaryAction(event.event_id)}
                        className={`inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors ${statusBadge?.label === 'PENDING REVIEW'
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : statusBadge?.label === 'CHANGES REQUESTED'
                                ? 'bg-orange-500 text-white hover:bg-orange-600'
                                : statusBadge?.label === 'APPROVED'
                                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                    >
                        {primaryActionLabel}
                    </button>
                    {secondaryActionLabel && onSecondaryAction && (
                        <button
                            onClick={() => onSecondaryAction(event.event_id)}
                            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 transition-colors"
                        >
                            {secondaryActionLabel}
                        </button>
                    )}
                    {onChatAction && (
                        <button
                            onClick={() => onChatAction(event.event_id)}
                            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                            title="Chat with Event Owner"
                        >
                            <FaComments className="mr-2" /> Chat
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
