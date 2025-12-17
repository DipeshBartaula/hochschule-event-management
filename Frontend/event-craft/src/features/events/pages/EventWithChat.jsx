import React, { useState } from "react";
import { FaCoffee, FaUserFriends } from "react-icons/fa";
import { useAuth } from "../../../context/AuthProvider";
import { getSidebarItems } from "../../../config/sidebarConfig";
import Sidebar from "../../../components/dashboard/Sidebar";
import DashboardHeader from "../../../components/dashboard/DashboardHeader";
import EventChatView from "../components/EventChatView";
import EventListView from "../components/EventListView";
// import InboxView from "../../chat/components/InboxView";
import ChatView from "../../chat/components/chat_components/ChatView";
import apiService from "../../../services/api";
export default function EventsWithChat() {
    const [activeView, setActiveView] = useState("event-chats");
    const [activeChatData, setActiveChatData] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const { user } = useAuth();

    const sidebarItems = getSidebarItems(user);
    const events = apiService.getEvents();

    const handleOpenPrivateChat = (chatData) => {
        setActiveChatData(chatData);
        setActiveView("private-chat");
    };

    const handleSelectEvent = (event) => {
        setSelectedEvent(event);
    };

    const handleBackToEventList = () => {
        setSelectedEvent(null);
    };

    const handleBackToInbox = () => {
        setActiveChatData(null);
        setActiveView("inbox");
    };

    const renderContent = () => {
        switch (activeView) {
            case "event-chats":
                return (
                    <div className="flex h-[calc(100vh-160px)] gap-4">
                        {}
                        <div className="w-1/3 bg-white rounded-lg border border-gray-200 p-4 overflow-y-auto">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                My Events
                            </h2>
                            <EventListView
                                events={events}
                                onSelectEvent={handleSelectEvent}
                                selectedEventId={selectedEvent?.id}
                            />
                        </div>

                        {}
                        <div className="flex-1">
                            {selectedEvent ? (
                                <EventChatView
                                    user={user}
                                    event={selectedEvent}
                                    eventId={selectedEvent.id}
                                    eventName={selectedEvent.eventName}
                                    onBack={handleBackToEventList}
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-200">
                                    <p className="text-gray-500">
                                        Select an event to open the group chat
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                );

            case "inbox":
                return <InboxView user={user} onOpenChat={handleOpenPrivateChat} />;

            case "private-chat":
                return activeChatData ? (
                    <ChatView
                        user={user} 
                        chatData={activeChatData} 
                        onBack={handleBackToInbox} 
                    />
                ) : (
                    <InboxView user={user} onOpenChat={handleOpenPrivateChat} />
                );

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
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={setActiveView}
                menuItems={sidebarItems}
            />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader user={user} />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto h-full">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
}
