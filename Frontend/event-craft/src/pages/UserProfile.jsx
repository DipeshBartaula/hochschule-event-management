import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import {
    FaClock,
    FaCheckCircle,
    FaTimesCircle,
    FaExclamationTriangle,
    FaUsers,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt,
    FaUserTag,
    FaChartBar,
    FaTicketAlt,
    FaCog,
    FaTachometerAlt,
    FaEdit
} from "react-icons/fa";
import { fetchMyProfile } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";

export default function UserProfile() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        console.log("UserProfile loaded");
        loadUserProfile();
    }, []);

    const loadUserProfile = async () => {
        try {
            console.log("Loading user profile");
            setLoading(true);
            const profile = await fetchMyProfile();
            console.log("User profile loaded:", profile);
            setUserProfile(profile);
        } catch (error) {
            console.error("Error loading user profile:", error);
            toast.error("Failed to load user profile");
        } finally {
            setLoading(false);
        }
    };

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

    const getMenuItems = () => {
        if (!user) return [];

        const baseItems = [];

        if (user.role === "Admin") {
            return [
                { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
                { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
                { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
                { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
                { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
                { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
                { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
            ];
        } else if (user.role === "EventOwner") {
            return [
                { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/organizer-dashboard" },
            ];
        } else {
            return [
                { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/user-dashboard" },
            ];
        }
    };

    const getDashboardPath = () => {
        if (!user) return "/";
        if (user.role === "Admin") return "/admin-dashboard";
        if (user.role === "EventOwner") return "/organizer-dashboard";
        return "/user-dashboard";
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
                <Sidebar
                    activeView={"profile"}
                    setActiveView={() => { }}
                    menuItems={getMenuItems()}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />
                <main className="flex-1 flex flex-col h-screen overflow-hidden">
                    <DashboardHeader
                        user={user}
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
                    />
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center py-12 text-gray-500">
                            <Spinner size="lg" state="user profile" />
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    if (!userProfile) {
        return (
            <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
                <Sidebar
                    activeView={"profile"}
                    setActiveView={() => { }}
                    menuItems={getMenuItems()}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />
                <main className="flex-1 flex flex-col h-screen overflow-hidden">
                    <DashboardHeader
                        user={user}
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
                    />
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-gray-500">Profile not found</div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            <Sidebar
                activeView={"profile"}
                setActiveView={() => { }}
                menuItems={getMenuItems()}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader
                    user={user}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
                />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-6xl mx-auto">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
                            <button
                                onClick={() => navigate(getDashboardPath())}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                            >
                                Back to Dashboard
                            </button>
                        </div>

                        {/* User Profile Header */}
                        <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
                            <div className="flex items-start gap-6">
                                {/* Avatar */}
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-3xl flex-shrink-0">
                                    {userProfile.full_name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>

                                {/* User Info */}
                                <div className="flex-1">
                                    <div className="flex items-center gap-4 mb-4">
                                        <h2 className="text-3xl font-bold text-gray-900">
                                            {userProfile.full_name || 'Unknown User'}
                                        </h2>
                                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium border ${getRoleColor(userProfile.role)}`}>
                                            <FaUserTag className="mr-1" />
                                            {userProfile.role}
                                        </span>
                                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium border ${getStatusColor(userProfile.verified_status)}`}>
                                            {userProfile.verified_status ? 'ACTIVE' : 'INACTIVE'}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600">
                                        <div className="flex items-center gap-2">
                                            <FaEnvelope className="text-gray-400" />
                                            <span>{userProfile.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaPhone className="text-gray-400" />
                                            <span>{userProfile.phone_number || 'Not provided'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaCalendarAlt className="text-gray-400" />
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
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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

                        {/* Recent Activity */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
