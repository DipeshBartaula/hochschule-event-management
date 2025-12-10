import React, { useEffect, useState } from 'react';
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
import { useLocation } from 'react-router-dom';

const OrganizerDashboard = () => {
    const location = useLocation();
    const { user } = useAuth();
    
    const [activeView, setActiveView] = useState(
        location.state?.activeView || 'dashboard'
    );
    const [activeChatData, setActiveChatData] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);
    const { events, addEvent, updateEvent, deleteEvent } = useEvents();
    const organizerMenuItems = getSidebarItems(user);

    // Update state when navigating from other pages
    useEffect(() => {
        if (location.state?.activeView) {
            setActiveView(location.state.activeView);
        }
    }, [location.state]);
    const handleCreateEvent = (formData) => {
        if (editingEvent) {
            updateEvent({ ...editingEvent, ...formData });
            setEditingEvent(null);
        } else {
            const newEvent = {
                eventName: formData.eventName,
                category: formData.category,
                eventDate: formData.eventDate,
                location: formData.location,
                price: formData.price || 'Free',
            };
            addEvent(newEvent);
        }
        setActiveView('my-events');
    };
    const handleEditEvent = (event) => {
        setEditingEvent(event);
        setActiveView('create-event');
    };
    const handleDeleteEvent = (eventId) => {
        if (window.confirm("Are you sure you want to delete this event?")) {
            deleteEvent(eventId);
        }
    };
    const handleMenuClick = (viewId) => {
        if (viewId === 'create-event' && activeView !== 'create-event') {
            setEditingEvent(null);
        }
        setActiveView(viewId);
    };
    const filteredEvents = events.filter(event =>
        event.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
        const newEvent = {
            eventName: formData.eventName,
            category: formData.category,
            eventDate: formData.eventDate,
            location: formData.location,
            price: formData.price || 'Free',
        };
        addEvent(newEvent);
        setActiveView('my-events');
    };

    const handleOpenChat = (chatData) => {
        setActiveChatData(chatData);
        setActiveView("chat");
    };

    const handleBackToInbox = () => {
        setActiveChatData(null);
        setActiveView("inbox");
    };

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardOverview events={filteredEvents} />;
            case 'my-events':
                return (
                    <OrganizerEvents
                        events={filteredEvents}
                        onCreateClick={() => {
                            setEditingEvent(null);
                            setActiveView('create-event');
                        }}
                        onEditClick={handleEditEvent}
                        onDeleteClick={handleDeleteEvent}
                    />
                );
            case 'create-event':
                return (
                    <CreateEventForm
                        onSubmit={handleCreateEvent}
                        initialData={editingEvent}
                    />
                );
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
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
            <Sidebar activeView={activeView} setActiveView={handleMenuClick} menuItems={organizerMenuItems} />
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto h-full">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};
export default OrganizerDashboard;
