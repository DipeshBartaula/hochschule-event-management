import React from "react";
import {
    FaUserTag,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt,
    FaTicketAlt,
    FaCheckCircle,
    FaChartBar,
    FaArrowLeft
} from "react-icons/fa";

export default function ProfileView({
    userProfile,
    headerActions,
    title = "My Profile",
    onBack,
    backLabel = "Back"
}) {
    if (!userProfile) return null;

    const getRoleColor = (role) => {
        switch (role) {
            case "Admin": return "bg-purple-50 text-purple-700 border-purple-200";
            case "EventOwner": return "bg-blue-50 text-blue-700 border-blue-200";
            case "Participant": return "bg-green-50 text-green-700 border-green-200";
            default: return "bg-gray-50 text-gray-700 border-gray-200";
        }
    };

    const getStatusColor = (status) => {
        return status
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-red-50 text-red-700 border-red-200";
    };

    return (
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="max-w-6xl mx-auto">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 md:mb-8">
                    {/* Left Side */}
                    <div className="flex items-center gap-4">
                        {/* Admin Style Back Button (Left) */}
                        {onBack && backLabel.includes("List") && (
                            <button
                                onClick={onBack}
                                className="inline-flex cursor-pointer items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                <FaArrowLeft />
                                {backLabel}
                            </button>
                        )}
                        {/* User Profile Title */}
                        {!backLabel.includes("List") && (
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h1>
                        )}
                    </div>

                    {/* Right Side */}
                    <div>
                        {/* User Style Back Button (Right) */}
                        {onBack && !backLabel.includes("List") && (
                            <button
                                onClick={onBack}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm md:text-base"
                            >
                                {backLabel}
                            </button>
                        )}
                    </div>
                </div>


                {/* User Profile Header Card */}
                <div className="bg-white rounded-xl shadow-sm p-4 md:p-8 mb-6 md:mb-8">
                    <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
                        {/* Avatar */}
                        <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xl md:text-3xl flex-shrink-0 mx-auto md:mx-0">
                            {userProfile.full_name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>

                        {/* User Info */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-4">
                                <h1 className="text-xl md:text-3xl font-bold text-gray-900">
                                    {userProfile.full_name || 'Unknown User'}
                                </h1>
                                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                                    <span className={`inline-flex items-center rounded-full px-2 md:px-3 py-1 text-xs md:text-sm font-medium border ${getRoleColor(userProfile.role)}`}>
                                        <FaUserTag className="mr-1" />
                                        {userProfile.role}
                                    </span>
                                    <span className={`inline-flex items-center rounded-full px-2 md:px-3 py-1 text-xs md:text-sm font-medium border ${getStatusColor(userProfile.verified_status)}`}>
                                        {userProfile.verified_status ? 'ACTIVE' : 'INACTIVE'}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:gap-4 text-gray-600 text-sm md:text-base">
                                <div className="flex items-center justify-center md:justify-start gap-2 min-w-0">
                                    <FaEnvelope className="text-gray-400 flex-shrink-0" />
                                    <span className="truncate">{userProfile.email}</span>
                                </div>
                                <div className="flex items-center justify-center md:justify-start gap-2">
                                    <FaPhone className="text-gray-400 flex-shrink-0" />
                                    <span>{userProfile.phone_number || 'Not provided'}</span>
                                </div>
                                <div className="flex items-center justify-center md:justify-start gap-2">
                                    <FaCalendarAlt className="text-gray-400 flex-shrink-0" />
                                    <span>
                                        Joined {new Date(userProfile.joined_date).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Actions (for Admin view) */}
                        {headerActions && (
                            <div className="flex flex-row md:flex-col justify-center gap-3 mt-4 md:mt-0">
                                {headerActions}
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats Grid */}
                {userProfile.role !== 'Admin' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                        {userProfile.role === 'EventOwner' && (
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                                        <FaTicketAlt className="text-blue-600" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {userProfile.stats?.eventsCreated || 0}
                                        </div>
                                        <div className="text-sm text-gray-500">Events Created</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {userProfile.role === 'Participant' && (
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                                        <FaCheckCircle className="text-green-600" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {userProfile.stats?.eventsAttended || 0}
                                        </div>
                                        <div className="text-sm text-gray-500">Events Attended</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {userProfile.role === 'EventOwner' && (
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                                        <FaChartBar className="text-purple-600" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {userProfile.stats?.averageRating || 'N/A'}
                                        </div>
                                        <div className="text-sm text-gray-500">Avg Rating</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Recent Activity */}
                {(userProfile.role === 'EventOwner' || userProfile.role === 'Participant') && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
                        {/* Recent Events Created */}
                        {userProfile.role === 'EventOwner' && (
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Events Created</h3>
                                {userProfile.recentEventsCreated && userProfile.recentEventsCreated.length > 0 ? (
                                    <div className="space-y-3">
                                        {userProfile.recentEventsCreated.map((event) => (
                                            <div key={event.event_id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                <div className="flex-1">
                                                    <div className="font-medium text-gray-900">{event.title}</div>
                                                    <div className="text-sm text-gray-500">
                                                        {new Date(event.event_date).toLocaleDateString()} • {event.status}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-gray-500 text-center py-4">No events created yet</div>
                                )}
                            </div>
                        )}

                        {/* Recent Events Attended */}
                        {userProfile.role === 'Participant' && (
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Events Attended</h3>
                                {userProfile.recentEventsAttended && userProfile.recentEventsAttended.length > 0 ? (
                                    <div className="space-y-3">
                                        {userProfile.recentEventsAttended.map((participation) => (
                                            <div key={participation.participation_id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                <div className="flex-1">
                                                    <div className="font-medium text-gray-900">{participation.Event.title}</div>
                                                    <div className="text-sm text-gray-500">
                                                        {new Date(participation.Event.event_date).toLocaleDateString()} • {participation.status}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-gray-500 text-center py-4">No events attended yet</div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
