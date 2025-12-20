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
    FaCog,
    FaTachometerAlt,
} from "react-icons/fa";
import { fetchMyProfile } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import ProfileView from "../components/profile/ProfileView";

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

    const getMenuItems = () => {
        if (!user) return [];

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
                <ProfileView
                    userProfile={userProfile}
                    title="My Profile"
                    onBack={() => navigate(getDashboardPath())}
                    backLabel="Back to Dashboard"
                />
            </main>
        </div>
    );
}

