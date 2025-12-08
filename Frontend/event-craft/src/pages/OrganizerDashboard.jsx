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

const OrganizerDashboard = () => {
    const [activeView, setActiveView] = useState('dashboard');
    const { events, addEvent } = useEvents();
    const { user } = useAuth()

    const organizerMenuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: <FaHome /> },
        { id: 'my-events', label: 'My Events', icon: <FaCalendarAlt /> },
        { id: 'create-event', label: 'Create Event', icon: <FaPlusCircle /> },
        { id: 'verify-tickets', label: 'Verify Tickets', icon: <FaSearch /> },
        { id: 'analytics', label: 'Analytics / Insights', icon: <FaChartBar /> },
        { id: 'messages', label: 'Chats / Messages', icon: <FaComments /> },
    ];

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
