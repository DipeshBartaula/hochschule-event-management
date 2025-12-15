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
import apiService from '../services/api';

const OrganizerDashboard = () => {
    const location = useLocation();
    const { user } = useAuth();
    const { events, setEvents, addEvent, updateEvent, deleteEvent } = useEvents();
    const [statusFilter, setStatusFilter] = useState('Approved')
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

    useEffect(() => {
        const loadEvents = async () => {
            try {
                const res = await apiService.ownerEvents({
                    page: 1,
                    pageSize: 20,
                    search: searchTerm,
                    status: statusFilter || undefined,
                });

                const items = (res.data || res).map(e => ({
                    eventId: e.id,
                    eventName: e.title,
                    category: e.category?.name,
                    eventDate: e.eventDate?.split('T')[0],
                    location: e.location,
                    eventThumbnail: e.bannerUrl,
                    status: e.status,
                }));

                setEvents(items);
            } catch (err) {
                console.error('Failed to load owner events', err);
            }
        };

        loadEvents();
    }, [statusFilter, searchTerm]);


    const handleCreateEvent = async (formData) => {
        try {
            // send to backend
            const formFields = await apiService.createEvent(formData);

            const newEvent = {
                banner: formFields.banner,
                eventId: formFields.event_id,
                eventTitle: formFields.title,
                eventDescription: formFields.description,
                eventCategory: formFields.category,
                eventDate: formFields.event_date?.split('T')[0],
                eventStartTime: formFields.startTime,
                eventEndTime: formFields.endTime,
                petsAllowed: formFields.petsAllowed,
                specialArrangements: formFields.specialArrangements,
                eventLocation: formFields.location,
                maxParticipants: Number(formFields.maxParticipants),
                price: Number(formFields.price),
                latitude: formFields.latitude,
                longitude: formFields.longitude,
                eventType: formFields.eventType,
                ...formData,
            };

            addEvent(newEvent);
            setActiveView('my-events');
            setEditingEvent(null);
        } catch (err) {
            console.error('Create event failed', err);
            alert('Failed to create event. Please try again.');
        }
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

    // const filteredEvents = events.filter(event =>
    //     event.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //     event.category.toLowerCase().includes(searchTerm.toLowerCase())
    // );

    const filteredEvents = events.filter(event => {
        const name = (event.eventName || event.eventTitle || '').toLowerCase();
        const category = (event.category || event.eventCategory || '').toLowerCase();
        const term = searchTerm.toLowerCase();
        return name.includes(term) || category.includes(term);
    });

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardOverview events={filteredEvents} />;

            case 'my-events':
                return (
                    <OrganizerEvents
                        events={filteredEvents}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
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
            { }
            <Sidebar
                activeView={activeView}
                setActiveView={handleMenuClick}
                menuItems={organizerMenuItems}
            />

            { }
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                { }
                <DashboardHeader
                    user={user}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                />

                { }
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
