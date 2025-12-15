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
import { CATEGORY_LABEL_BY_ID } from '../config/categories';

const OrganizerDashboard = () => {
    const location = useLocation();
    const { user } = useAuth();
    const { events, setEvents, addEvent, updateEvent, deleteEvent } = useEvents();
    const [statusFilter, setStatusFilter] = useState('')
    const [activeView, setActiveView] = useState(
        location.state?.activeView || 'dashboard'
    );
    const [activeChatData, setActiveChatData] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const organizerMenuItems = getSidebarItems(user);

    useEffect(() => {
        if (location.state?.activeView) {
            setActiveView(location.state.activeView);
        }
    }, [location.state]);

    const FILE_BASE = 'https://gdsd-project-group-3.onrender.com';
    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };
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
                    eventId: e.event_id,
                    eventName: e.title,
                    eventDescription: e.description,
                    category: CATEGORY_LABEL_BY_ID[e.category_id] || 'other',
                    eventDate: e.event_date?.split('T')[0],
                    location: e.location,
                    eventThumbnail: e.event_banner
                        ? `${FILE_BASE}/${e.event_banner}`
                        : 'fallback-image-url',
                    status: e.status,
                    organizerName: e.organizer_name,
                    eventStartTime: formatTime(e.event_start_time),
                    eventEndTime: formatTime(e.event_end_time),
                    maxParticipants: e.max_participants,
                    specialArrangements: e.special_arrangements || 'No Special Arrangements',
                    petsAllowed: e.pets_allowed ? 'Pets Allowed' : 'Pets Not Allowed',
                    disapprovalReason: e.disapproval_reason,
                }));

                setEvents(items);
            } catch (err) {
                console.error('Failed to load owner events', err);
            }
        };

        loadEvents();
    }, [statusFilter, searchTerm]);

    const eventData = (e) => ({
        eventId: e.event_id,
        eventName: e.title,
        eventDescription: e.description,
        category: CATEGORY_LABEL_BY_ID[e.category_id] || 'other',
        eventDate: e.event_date?.split('T')[0],
        location: e.location,
        eventThumbnail: e.event_banner ? `${FILE_BASE}/${e.event_banner}` : '',
        status: e.status,
        organizerName: e.organizer_name,
        eventStartTime: formatTime(e.event_start_time),
        eventEndTime: formatTime(e.event_end_time),
        maxParticipants: e.max_participants,
        specialArrangements: e.special_arrangements || 'No Special Arrangements',
        petsAllowed: e.pets_allowed ? 'Pets Allowed' : 'Pets Not Allowed',
    });

    const handleSubmitEvent = async (formData) => {
        try {
            if (editingEvent) {
                const updated = await apiService.updateEvent(editingEvent.eventId, formData);
                updateEvent(eventData(updated));
            } else {
                const created = await apiService.createEvent(formData);
                addEvent(eventData(created));
            }
            setActiveView('my-events');
            setEditingEvent(null);
        } catch (err) {
            console.error('Save event failed', err);
            alert('Failed to save event. Please try again.');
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
        setIsSidebarOpen(false);
    };

    const handleOpenChat = (chatData) => {
        setActiveChatData(chatData);
        setActiveView("chat");
    };

    const handleBackToInbox = () => {
        setActiveChatData(null);
        setActiveView("inbox");
    };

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
                        onSubmit={handleSubmitEvent}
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
        <div className="flex h-full overflow-hidden bg-gray-50 font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={handleMenuClick}
                menuItems={organizerMenuItems}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader
                    user={user}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
                />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-5xl mx-auto">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrganizerDashboard;
