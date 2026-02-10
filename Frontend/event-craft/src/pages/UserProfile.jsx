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
import { getSidebarItems } from "../config/sidebarConfig";
import apiService from "../services/api";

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

            if (profile.role === 'EventOwner') {
                try {
                    const stats = await apiService.getOrganizerStats();
                    profile.stats = {
                        ...profile.stats,
                        eventsCreated: stats.totalEvents || 0,
                        averageRating: stats.averageRating || 'N/A'
                    };
                } catch (err) {
                    console.error("Failed to load organizer stats", err);
                }
            }

            setUserProfile(profile);
        } catch (error) {
            console.error("Error loading user profile:", error);
            toast.error("Failed to load user profile");
        } finally {
            setLoading(false);
        }
    };



    const getDashboardPath = () => {
        if (!user) return "/";
        if (user.role === "Admin") return "/admin-dashboard";
        if (user.role === "EventOwner") return "/organizer-dashboard";
        return "/user-dashboard";
    };

    const handleSidebarNavigation = (viewId) => {
        const path = getDashboardPath();
        navigate(path, { state: { activeView: viewId } });
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
                <Sidebar
                    activeView={"profile"}
                    setActiveView={handleSidebarNavigation}
                    menuItems={getSidebarItems(user)}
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
                    setActiveView={handleSidebarNavigation}
                    menuItems={getSidebarItems(user)}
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
                setActiveView={handleSidebarNavigation}
                menuItems={getSidebarItems(user)}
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

