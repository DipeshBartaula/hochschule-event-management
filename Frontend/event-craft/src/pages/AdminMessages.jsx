import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import ChatContainer from "../features/chat/components/ChatContainer";
import { useAuth } from "../context/AuthProvider";
import { getSidebarItems } from "../config/sidebarConfig";

const AdminMessages = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [activeView, setActiveView] = useState("messages");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [initialTargetChatId, setInitialTargetChatId] = useState(null);

    const sidebarItems = getSidebarItems(user);

    // Get chat props from navigation state if available
    useEffect(() => {
        if (location.state?.targetChatId) {
            setInitialTargetChatId(location.state.targetChatId);
            // Clear the navigation state after capturing it
            navigate("/admin/messages", { replace: true, state: {} });
        }
    }, [location.state?.targetChatId]);

    const handleBack = () => {
        // Clear the initial target when going back
        setInitialTargetChatId(null);
    };

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={() => { }}
                menuItems={sidebarItems}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader
                    user={user}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onToggleSidebar={() => setIsSidebarOpen(true)}
                />

                <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto h-full">
                        <h1 className="text-2xl font-semibold mb-6">Messages</h1>
                        <div className="h-[calc(100vh-200px)]">
                            <ChatContainer
                                user={user}
                                targetChatId={initialTargetChatId}
                                onBack={handleBack}
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminMessages;
