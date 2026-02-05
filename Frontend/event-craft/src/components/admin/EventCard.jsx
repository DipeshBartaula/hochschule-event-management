import React from "react";
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUser, FaComments, FaEdit, FaTrash, FaPlus } from "react-icons/fa";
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

    // Helper function to check if a value is null/undefined/empty
    const isEmpty = (value) => {
        return value === null || value === undefined || value === '' || 
               (typeof value === 'string' && value.trim() === '');
    };

    // Helper function to get field change type: 'deleted', 'added', 'edited', or null
    const getFieldChangeType = (fieldName) => {
        const diffs = event.owner_change_fields?.diffs;
        if (!diffs || typeof diffs !== 'object') return null;
        
        // Map the frontend field name to backend field name
        const backendFieldName = fieldNameMap[fieldName] || fieldName;
        const diff = diffs[backendFieldName];
        
        if (!diff) return null;
        
        const { previous, current } = diff;
        const prevEmpty = isEmpty(previous);
        const currEmpty = isEmpty(current);
        
        if (!prevEmpty && currEmpty) {
            return 'deleted';
        } else if (prevEmpty && !currEmpty) {
            return 'added';
        } else if (!prevEmpty && !currEmpty && previous !== current) {
            return 'edited';
        }
        
        return null;
    };

    // Helper function to check if a field was changed (any type)
    const isFieldChanged = (fieldName) => {
        return getFieldChangeType(fieldName) !== null;
    };

    // Helper function to get highlight classes for changed fields
    const getHighlightClasses = (fieldName) => {
        const changeType = getFieldChangeType(fieldName);
        if (!changeType) return "";
        
        switch (changeType) {
            case 'deleted':
                return "bg-red-50 border border-red-300 rounded px-2 py-1";
            case 'added':
                return "bg-green-50 border border-green-300 rounded px-2 py-1";
            case 'edited':
                return "bg-yellow-50 border border-yellow-300 rounded px-2 py-1";
            default:
                return "";
        }
    };

    // Helper function to get the icon for a changed field
    const getFieldChangeIcon = (fieldName) => {
        const changeType = getFieldChangeType(fieldName);
        if (!changeType) return null;
        
        switch (changeType) {
            case 'deleted':
                return <FaTrash className="inline ml-2 text-red-600 text-sm" title="This field was deleted" />;
            case 'added':
                return <FaPlus className="inline ml-2 text-green-600 text-sm" title="This field was added" />;
            case 'edited':
                return <FaEdit className="inline ml-2 text-yellow-600 text-sm" title="This field was changed" />;
            default:
                return null;
        }
    };

    // Helper function to get the icon for a changed field (extra small size)
    const getFieldChangeIconXS = (fieldName) => {
        const changeType = getFieldChangeType(fieldName);
        if (!changeType) return null;
        
        switch (changeType) {
            case 'deleted':
                return <FaTrash className="ml-1 text-red-600 text-xs" title="This field was deleted" />;
            case 'added':
                return <FaPlus className="ml-1 text-green-600 text-xs" title="This field was added" />;
            case 'edited':
                return <FaEdit className="ml-1 text-yellow-600 text-xs" title="This field was changed" />;
            default:
                return null;
        }
    };

    // Get counts of different field change types
    const getFieldChangeCounts = () => {
        const diffs = event.owner_change_fields?.diffs;
        if (!diffs || typeof diffs !== 'object') {
            return { deleted: 0, added: 0, edited: 0, total: 0 };
        }
        
        let deleted = 0, added = 0, edited = 0;
        
        Object.keys(diffs).forEach((backendFieldName) => {
            const diff = diffs[backendFieldName];
            if (!diff) return;
            
            const { previous, current } = diff;
            const prevEmpty = isEmpty(previous);
            const currEmpty = isEmpty(current);
            
            if (!prevEmpty && currEmpty) {
                deleted++;
            } else if (prevEmpty && !currEmpty) {
                added++;
            } else if (!prevEmpty && !currEmpty && previous !== current) {
                edited++;
            }
        });
        
        return { deleted, added, edited, total: deleted + added + edited };
    };

    const fieldChangeCounts = getFieldChangeCounts();
    const changedFieldsCount = fieldChangeCounts.total;

    return (
        <div className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
            <div className={`absolute left-0 top-0 h-full w-1 ${borderColor}`} />
            <div className="ml-1 p-3 md:p-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
                <img
                    src={resolveImageUrl(event.eventThumbnail) || resolveImageUrl(event.event_banner) || "/placeholder-event.jpg"}
                    alt={event.title}
                    className="w-full md:w-32 h-40 md:h-24 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <div className={`text-base md:text-lg font-semibold text-slate-900 ${getHighlightClasses('title')}`}>
                            {event.title}
                            {getFieldChangeIcon('title')}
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
                            {getFieldChangeIconXS('event_date')}
                        </div>
                        <div className={`flex items-center gap-1 ${getHighlightClasses('event_start_time')}`}>
                            <FaClock className="text-slate-400" />
                            <span>{formatEventTime(event.event_start_time)}</span>
                            {getFieldChangeIconXS('event_start_time')}
                        </div>
                        <div className={`flex items-center gap-1 ${getHighlightClasses('location')}`}>
                            <FaMapMarkerAlt className="text-slate-400" />
                            <span>{event.location}</span>
                            {getFieldChangeIconXS('location')}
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
                        {getFieldChangeIcon('description')}
                    </div>

                    {/* Changed Fields Indicator */}
                    {changedFieldsCount > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                            {fieldChangeCounts.deleted > 0 && (
                                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1 inline-flex items-center gap-1">
                                    <FaTrash />
                                    <span>{fieldChangeCounts.deleted} deleted</span>
                                </div>
                            )}
                            {fieldChangeCounts.added > 0 && (
                                <div className="text-xs text-green-700 bg-green-50 border border-green-200 rounded px-2 py-1 inline-flex items-center gap-1">
                                    <FaPlus />
                                    <span>{fieldChangeCounts.added} added</span>
                                </div>
                            )}
                            {fieldChangeCounts.edited > 0 && (
                                <div className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-2 py-1 inline-flex items-center gap-1">
                                    <FaEdit />
                                    <span>{fieldChangeCounts.edited} edited</span>
                                </div>
                            )}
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
                <div className="flex flex-row md:flex-col gap-2 mt-2 md:mt-0">
                    <button
                        onClick={() => onPrimaryAction(event.event_id)}
                        className={`flex-1 md:flex-none inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors ${statusBadge?.label === 'PENDING REVIEW'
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
                            className="flex-1 md:flex-none inline-flex cursor-pointer items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 transition-colors"
                        >
                            {secondaryActionLabel}
                        </button>
                    )}
                    {onChatAction && (
                        <button
                            onClick={() => onChatAction(event.event_id)}
                            className="flex-1 md:flex-none inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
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
