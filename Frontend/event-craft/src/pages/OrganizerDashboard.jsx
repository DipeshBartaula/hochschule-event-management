import React, { useState } from 'react';
import { FaPlusCircle, FaHome, FaCalendarAlt, FaChartBar, FaComments } from 'react-icons/fa';
import { useEvents } from '../context/EventContext';

// Import extracted components
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import CreateEventForm from '../components/dashboard/CreateEventForm';
import AnalyticsView from '../components/dashboard/AnalyticsView';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import OrganizerEvents from '../components/dashboard/OrganizerEvents';
import { useAuth } from '../context/AuthProvider';

const OrganizerDashboard = () => {
    const [activeView, setActiveView] = useState('dashboard');
    const { events, addEvent } = useEvents();
    const {user} = useAuth()

    const organizerMenuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: <FaHome /> },
        { id: 'my-events', label: 'My Events', icon: <FaCalendarAlt /> },
        { id: 'create-event', label: 'Create Event', icon: <FaPlusCircle /> },
        { id: 'analytics', label: 'Analytics / Insights', icon: <FaChartBar /> },
        { id: 'messages', label: 'Chats / Messages', icon: <FaComments /> },
    ];

    const handleCreateEvent = (formData) => {
        // Create a new event object
        const newEvent = {
            eventName: formData.eventName,
            category: formData.category,
            eventDate: formData.eventDate,
            location: formData.location,
            price: formData.price || 'Free',
            organizerName: 'Mr. Organizer', // Hardcoded for now as per requirements
            eventThumbnail: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Placeholder image
            // Add other fields if needed for details view later
        };

        addEvent(newEvent);
        setActiveView('my-events'); // Redirect to My Events
    };

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard':
                return <DashboardOverview events={events} />;
            case 'my-events':
                return <OrganizerEvents events={events} onCreateClick={() => setActiveView('create-event')} />;
            case 'create-event':
                return <CreateEventForm onSubmit={handleCreateEvent} />;
            case 'analytics':
                return <AnalyticsView />;
            default:
                return <div className="p-12 text-center text-gray-500">Work in Progress</div>;
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            <Sidebar activeView={activeView} setActiveView={setActiveView} menuItems={organizerMenuItems} />
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader user = {user}/>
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
