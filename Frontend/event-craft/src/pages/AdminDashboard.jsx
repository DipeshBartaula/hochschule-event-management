import React, { useState } from 'react';
import { FaList, FaCheckCircle, FaTimesCircle, FaUsers, FaTags, FaSignOutAlt, FaTimesCircle as FaTimesCircleIcon, FaPlusCircle, FaUserCircle } from 'react-icons/fa';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import { useEvents } from '../context/EventContext';
import AdminEventList from '../components/admin/AdminEventList';
import UsersManagement from '../components/admin/UsersManagement';
import CategoryManagement from '../components/admin/CategoryManagement';
import RejectionModal from '../components/admin/RejectionModal';
const USERS_LIST = [
    { id: 1, name: "Alice Organizer", role: "Organizer", email: "alice@example.com", status: "Active" },
    { id: 2, name: "Bob User", role: "User", email: "bob@example.com", status: "Active" },
    { id: 3, name: "Charlie Admin", role: "Admin", email: "charlie@example.com", status: "Active" },
    { id: 4, name: "Dave Spammer", role: "User", email: "dave@spam.com", status: "Blocked" },
    { id: 5, name: "Eve Planner", role: "Organizer", email: "eve@example.com", status: "Active" },
];
const CATEGORIES = [
    { id: 1, name: "Sports", count: 12 },
    { id: 2, name: "Arts", count: 8 },
    { id: 3, name: "Technology", count: 15 },
    { id: 4, name: "Music", count: 10 },
];
const AdminDashboard = () => {
    const [activeView, setActiveView] = useState('pending');
    const { events, rejectEvent } = useEvents();
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [viewingEvent, setViewingEvent] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [usersList, setUsersList] = useState(USERS_LIST);
    const pendingEvents = events.filter(e => e.status === 'Pending' || !e.status); 
    const approvedEvents = events.filter(e => e.status === 'Approved');
    const rejectedEvents = events.filter(e => e.status === 'Rejected');
    const filterBySearch = (items, key = 'eventName') => {
        if (!searchTerm) return items;
        return items.filter(item => {
            const val = item[key] || item.name;
            return val && val.toLowerCase().includes(searchTerm.toLowerCase());
        });
    };
    const handleRejectClick = (event) => {
        setSelectedEvent(event);
        setActiveView('rejection-view');
    };
    const handleConfirmReject = (eventId, reason) => {
        rejectEvent(eventId, reason);
        alert(`Event rejected.`);
        setSelectedEvent(null);
        setActiveView('pending');
    };
    const handleCancelReject = () => {
        setSelectedEvent(null);
        setActiveView('pending');
    };
    const toggleUserStatus = (userId) => {
        setUsersList(usersList.map(user => {
            if (user.id === userId) {
                return { ...user, status: user.status === 'Active' ? 'Blocked' : 'Active' };
            }
            return user;
        }));
    };
    const adminMenuItems = [
        { id: 'pending', label: 'Pending Events', icon: <FaList /> },
        { id: 'approved', label: 'Approved Events', icon: <FaCheckCircle /> },
        { id: 'rejected', label: 'Rejected Events', icon: <FaTimesCircle /> },
        { id: 'users', label: 'Users Management', icon: <FaUsers /> },
        { id: 'categories', label: 'Categories', icon: <FaTags /> },
        { id: 'logout', label: 'Log Out', icon: <FaSignOutAlt />, path: '/' },
    ];
    const renderContent = () => {
        switch (activeView) {
            case 'pending':
                return <AdminEventList
                    events={filterBySearch(pendingEvents, 'eventName')}
                    activeView="pending"
                    onRejectClick={handleRejectClick}
                    onViewDetails={setViewingEvent}
                />;
            case 'approved':
                return <AdminEventList
                    events={filterBySearch(approvedEvents, 'eventName')}
                    activeView="approved"
                />;
            case 'rejected':
                return <AdminEventList
                    events={filterBySearch(rejectedEvents, 'eventName')}
                    activeView="rejected"
                />;
            case 'users':
                return <UsersManagement
                    users={filterBySearch(usersList, 'name')}
                    onToggleStatus={toggleUserStatus}
                />;
            case 'categories':
                return <CategoryManagement categories={CATEGORIES} />;
            case 'rejection-view':
                return <RejectionModal
                    event={selectedEvent}
                    onConfirm={handleConfirmReject}
                    onCancel={handleCancelReject}
                />;
            default:
                return <div className="p-10 text-center text-gray-500">View Not Implemented Yet</div>;
        }
    };
    return (
        <div className="flex h-full bg-gray-50 font-sans text-gray-900">
            <Sidebar activeView={activeView} setActiveView={setActiveView} menuItems={adminMenuItems} />
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader user="Admin User" searchTerm={searchTerm} onSearchChange={setSearchTerm} />
                <div className="flex-1 overflow-y-auto p-8">
                    <h1 className="text-3xl font-light mb-8">Admin Dashboard</h1>
                    <div className="max-w-6xl mx-auto">
                        {renderContent()}
                    </div>
                </div>
                {viewingEvent && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl relative">
                            <button
                                onClick={() => setViewingEvent(null)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors"
                            >
                                <FaTimesCircleIcon size={24} />
                            </button>
                            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-4">Event Details</h2>
                            <div className="space-y-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="w-full md:w-1/3">
                                        <img
                                            src={viewingEvent.eventThumbnail}
                                            alt="Event Placeholder"
                                            className="w-full h-40 object-cover rounded-xl"
                                        />
                                    </div>
                                    <div className="w-full md:w-2/3 space-y-3">
                                        <h3 className="text-xl font-bold text-gray-900">{viewingEvent.eventName}</h3>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="block font-bold text-gray-700">Date</span>
                                                {viewingEvent.eventDate}
                                            </div>
                                            <div>
                                                <span className="block font-bold text-gray-700">Location</span>
                                                {viewingEvent.location}
                                            </div>
                                            <div>
                                                <span className="block font-bold text-gray-700">Category</span>
                                                {viewingEvent.category}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 mb-2">Description</h4>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        {viewingEvent.description || "No description provided for this event."}
                                    </p>
                                </div>
                                <div className="flex justify-end pt-4 border-t">
                                    <button
                                        onClick={() => setViewingEvent(null)}
                                        className="px-6 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};
export default AdminDashboard;
