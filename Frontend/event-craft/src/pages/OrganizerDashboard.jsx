import React, { useState } from 'react';
import { FaPlusCircle, FaHome, FaCalendarAlt, FaChartBar, FaComments, FaSearch } from 'react-icons/fa';
import { useEvents } from '../context/EventContext';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import CreateEventForm from '../components/dashboard/CreateEventForm';
import AnalyticsView from '../components/dashboard/AnalyticsView';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import OrganizerEvents from '../components/dashboard/OrganizerEvents';
import { useAuth } from '../context/AuthProvider';
import TicketVerifier from '../components/dashboard/OrganizerTicketVerifier';
import { path } from 'framer-motion/client';
import { getSidebarItems } from '../config/sidebarConfig';
import InboxView from '../features/chat/components/InboxView';
import ChatView from '../features/chat/components/ChatView';

const OrganizerDashboard = () => {
    const [activeView, setActiveView] = useState('dashboard');
    const [activeChatData, setActiveChatData] = useState(null);
    const { events, addEvent } = useEvents();
    const { user } = useAuth()

    // sidebar menu items based on user role
    const organizerMenuItems = getSidebarItems(user);

    const handleCreateEvent = (formData) => {
        const newEvent = {
            eventName: formData.eventName,
            category: formData.category,
            eventDate: formData.eventDate,
            location: formData.location,
            price: formData.price || 'Free',
        };
        addEvent(newEvent);

    };

    const handleOpenChat = (chatData) => {
        setActiveChatData(chatData);
        setActiveView("chat");
    };

    const handleBackToInbox = () => {
        setActiveChatData(null);
        setActiveView("inbox");
    };

    // render content based on active view
    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardOverview events={events} />;
            case 'my-events':
                return <OrganizerEvents events={events} onCreateClick={() => setActiveView('create-event')} />;
            case 'create-event':
                return <CreateEventForm onSubmit={handleCreateEvent} />;
            case 'verify-tickets':
                return <TicketVerifier />;
            case 'analytics':
                return <AnalyticsView />;
            case 'inbox':
                return <InboxView user={user} onOpenChat={handleOpenChat} />;
            case 'chat':
                return activeChatData ? (
                    <ChatView
                        user={user} 
                        chatData={activeChatData} 
                        onBack={handleBackToInbox} 
                    />
                ) : (
                    <InboxView user={user} onOpenChat={handleOpenChat} />
                );
            default:
                return <div className="p-12 text-center text-gray-500">Work in Progress</div>;
        }
    };

    return (
        <div className="flex h-full bg-gray-50 font-sans text-gray-900">
            <Sidebar activeView={activeView} setActiveView={setActiveView} menuItems={organizerMenuItems} />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader user={user} />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrganizerDashboard;
