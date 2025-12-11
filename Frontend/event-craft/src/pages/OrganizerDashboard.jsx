import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthProvider';
import { getSidebarItems } from '../config/sidebarConfig';

import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import CreateEventForm from '../components/dashboard/CreateEventForm';
import AnalyticsView from '../components/dashboard/AnalyticsView';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import OrganizerEvents from '../components/dashboard/OrganizerEvents';
import TicketVerifier from '../components/dashboard/OrganizerTicketVerifier';
import InboxView from '../features/chat/components/InboxView';
import ChatView from '../features/chat/components/ChatView';

const OrganizerDashboard = () => {
    const location = useLocation();
    const { user } = useAuth();
    const { events, addEvent, updateEvent, deleteEvent } = useEvents();

    const [activeView, setActiveView] = useState(
        location.state?.activeView || 'dashboard'
    );
    const [activeChatData, setActiveChatData] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);

    const organizerMenuItems = getSidebarItems(user);

    useEffect(() => {
        if (location.state?.activeView) {
            setActiveView(location.state.activeView);
        }
    }, [location.state]);

    const handleCreateEvent = (formData) => {
        if (editingEvent) {
            // Ensure we keep the ID and other properties while overwriting with form data
            const updatedEvent = {
                ...editingEvent,
                ...formData
            };
            console.log("Updating event:", updatedEvent);
            updateEvent(updatedEvent);
            setEditingEvent(null);
        } else {
            const newEvent = {
                eventName: formData.eventName,
                category: formData.category,
                eventDate: formData.eventDate,
                location: formData.location,
                price: formData.price || 'Free',
                // Add all other fields
                ...formData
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

    const handleOpenChat = (chatData) => {
        setActiveChatData(chatData);
        setActiveView("chat");
    };

    const handleBackToInbox = () => {
        setActiveChatData(null);
        setActiveView("inbox");
    };

    const filteredEvents = events.filter(event =>
        event.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                return (
                    <div className="p-12 text-center text-gray-500">
                        Work in Progress
                    </div>
                );
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
            {/* Sidebar - Fixed */}
            <Sidebar
                activeView={activeView}
                setActiveView={handleMenuClick}
                menuItems={organizerMenuItems}
            />

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Header - Fixed at top */}
                <DashboardHeader
                    user={user}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                />

                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-5xl mx-auto h-full">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrganizerDashboard;
