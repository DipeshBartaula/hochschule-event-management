import React, { useState } from 'react';
import { FaPlusCircle, FaHome, FaCalendarAlt, FaChartBar, FaComments } from 'react-icons/fa';
import { useEvents } from '../context/EventContext';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import CreateEventForm from '../components/dashboard/CreateEventForm';
import AnalyticsView from '../components/dashboard/AnalyticsView';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import OrganizerEvents from '../components/dashboard/OrganizerEvents';
const OrganizerDashboard = () => {
    const [activeView, setActiveView] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);
    const { events, addEvent, updateEvent, deleteEvent } = useEvents();
    const organizerMenuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: <FaHome /> },
        { id: 'my-events', label: 'My Events', icon: <FaCalendarAlt /> },
        { id: 'create-event', label: 'Create Event', icon: <FaPlusCircle /> },
        { id: 'analytics', label: 'Analytics / Insights', icon: <FaChartBar /> },
        { id: 'messages', label: 'Chats / Messages', icon: <FaComments /> },
    ];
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
            case 'analytics':
                return <AnalyticsView />;
            default:
                return <div className="p-12 text-center text-gray-500">Work in Progress</div>;
        }
    };
    return (
        <div className="flex h-full bg-gray-50 font-sans text-gray-900">
            <Sidebar activeView={activeView} setActiveView={handleMenuClick} menuItems={organizerMenuItems} />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader searchTerm={searchTerm} onSearchChange={setSearchTerm} />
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
