import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
    FaHome,
    FaCalendarAlt,
    FaComments,
    FaCoffee,
    FaUserFriends,
} from "react-icons/fa";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import MyEventsList from "../components/dashboard/MyEventsList";
const UserDashboard = () => {
    const location = useLocation();
    const [searchTerm, setSearchTerm] = useState("");
    const [activeView, setActiveView] = useState("my-events");
    const userMenuItems = [
        { id: "home", label: "Home", icon: <FaHome />, path: "/" },
        { id: "my-events", label: "My Events", icon: <FaCalendarAlt />, path: "/user-dashboard?view=my-events" },
        { id: "event-chats", label: "Event Chats", icon: <FaComments />, path: "/user-dashboard/chat?user=1" },
        { id: "coffee", label: "Coffee Buddies", icon: <FaCoffee />, path: "/user-dashboard?view=coffee" },
    ];
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const view = params.get("view");
        if (view === "coffee") {
            setActiveView("coffee");
        } else if (view === "my-events") {
            setActiveView("my-events");
        } else {
            setActiveView("my-events");
        }
    }, [location.search]);
    const renderContent = () => {
        switch (activeView) {
            case "my-events":
                return <MyEventsList userId={1} searchTerm={searchTerm} />;
            case "coffee":
                return (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                        <FaCoffee size={48} className="mb-4 text-gray-300" />
                        <p className="text-lg">Coffee Buddies coming soon…</p>
                    </div>
                );
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                        <FaUserFriends size={48} className="mb-4 text-gray-300" />
                        <p className="text-lg">Select an item from the menu</p>
                    </div>
                );
        }
    };
    return (
        <div className="flex h-full bg-gray-50 font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={setActiveView}
                menuItems={userMenuItems}
            />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader user="Mr. User" searchTerm={searchTerm} onSearchChange={setSearchTerm} />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-5xl mx-auto">{renderContent()}</div>
                </div>
            </main>
        </div>
    );
};
export default UserDashboard;
