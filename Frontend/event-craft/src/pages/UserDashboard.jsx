import React, { useState } from 'react';
import { FaHome, FaCalendarAlt, FaComments, FaCoffee, FaUserFriends } from 'react-icons/fa';

// Import extracted components
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import MyEventsList from '../components/dashboard/MyEventsList';

const UserDashboard = () => {
    const [activeView, setActiveView] = useState('my-events');

    // User-specific menu items based on wireframe
    const userMenuItems = [
        { id: 'home', label: 'Home', icon: <FaHome />, path: '/' },
        { id: 'my-events', label: 'My Events', icon: <FaCalendarAlt /> },
        { id: 'chats', label: 'Event Chats', icon: <FaComments /> },
        { id: 'coffee', label: 'Coffee Buddies', icon: <FaCoffee /> },
    ];

    const renderContent = () => {
        switch (activeView) {
            case 'my-events':
                return <MyEventsList />;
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
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            <Sidebar activeView={activeView} setActiveView={setActiveView} menuItems={userMenuItems} />
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader user="Mr. User" />
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-5xl mx-auto">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default UserDashboard;
