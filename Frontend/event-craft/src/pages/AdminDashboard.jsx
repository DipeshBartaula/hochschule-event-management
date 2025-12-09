import React, { useState } from 'react';
import { FaHome, FaCalendarAlt, FaPlusCircle, FaCheckCircle, FaTimesCircle, FaUsers, FaList, FaSignOutAlt, FaTags, FaBan, FaUserCircle, FaUnlock } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';

 
const PENDING_EVENTS = [
    { id: 1, name: "Football Game", date: "09/11/2025, 10:00", organizer: "City Sports", status: "Pending" },
    { id: 2, name: "Art Workshop", date: "10/11/2025, 14:00", organizer: "Creative Minds", status: "Pending" },
    { id: 3, name: "Tech Talk", date: "12/11/2025, 18:00", organizer: "Tech Hub", status: "Pending" },
    { id: 4, name: "Charity Run", date: "15/11/2025, 08:00", organizer: "Community First", status: "Pending" },
];

const APPROVED_EVENTS = [
    { id: 101, name: "Music Festival", date: "01/12/2025, 12:00", status: "Approved", description: "A weekend of live music and food stalls." },
    { id: 102, name: "Book Fair", date: "05/12/2025, 09:00", status: "Approved", description: "Annual book fair with guest authors." },
    { id: 103, name: "Science Expo", date: "10/12/2025, 10:00", status: "Approved", description: "Interactive science exhibits for all ages." },
];

const REJECTED_EVENTS = [
    { id: 201, name: "Illegal Gathering", date: "01/11/2025, 00:00", status: "Rejected", description: "Protest without permit.", rejectionReason: "Violates local assembly laws." },
    { id: 202, name: "Spam Event", date: "02/11/2025, 00:00", status: "Rejected", description: "Win a free iPhone now!!", rejectionReason: "Spam/Scam content detected." },
];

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
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [viewingEvent, setViewingEvent] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");

     
    const filterBySearch = (items, key = 'name') => {
        if (!searchTerm) return items;
        return items.filter(item => item[key].toLowerCase().includes(searchTerm.toLowerCase()));
    };

    const filteredPending = filterBySearch(PENDING_EVENTS);
    const filteredApproved = filterBySearch(APPROVED_EVENTS);
    const filteredRejected = filterBySearch(REJECTED_EVENTS);

    const handleViewDetails = (event) => {
        setViewingEvent(event);
    };

    const closeViewDetails = () => {
        setViewingEvent(null);
    };

     
    const [usersList, setUsersList] = useState(USERS_LIST);
    const [usersTab, setUsersTab] = useState('all');  

    const handleRejectClick = (event) => {
        setSelectedEvent(event);
        setActiveView('rejection-view');
        setRejectionReason('');
    };

    const handleConfirmReject = () => {
        alert(`Event "${selectedEvent.name}" rejected. Reason: ${rejectionReason}`);
         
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

    const getFilteredUsers = () => {
         
        let filtered = usersList;
        switch (usersTab) {
            case 'organizers': filtered = usersList.filter(u => u.role === 'Organizer'); break;
            case 'blocked': filtered = usersList.filter(u => u.status === 'Blocked'); break;
            default: break;
        }
         
        return filterBySearch(filtered, 'name');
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
                return (
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">Events Pending for Approval</h2>
                        <div className="space-y-4">
                            {filteredPending.length > 0 ? filteredPending.map(event => (
                                <div key={event.id} className="flex flex-col md:flex-row justify-between items-center p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                                    <div className="w-full md:w-1/3">
                                        <h3 className="font-bold text-gray-900">{event.name}</h3>
                                        <p className="text-xs text-gray-500">{event.organizer}</p>
                                    </div>
                                    <div className="w-full md:w-1/3 text-sm text-gray-600">
                                        Date/Time: {event.date}
                                    </div>
                                    <div className="w-full md:w-auto mt-2 md:mt-0 flex gap-2">
                                        <button
                                            onClick={() => handleRejectClick(event)}
                                            className="px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                                        >
                                            Reject
                                        </button>
                                        <button
                                            onClick={() => handleViewDetails(event)}
                                            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors w-full md:w-auto"
                                        >
                                            Event Details
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center text-gray-500 py-4">No matching events found.</div>
                            )}
                        </div>
                    </div>
                );

            case 'approved':
            case 'rejected':
                const list = activeView === 'approved' ? filteredApproved : filteredRejected;
                const title = activeView === 'approved' ? 'Approved Events' : 'Rejected Events';

                return (
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">{title}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {list.length > 0 ? list.map(event => (
                                <div key={event.id} className="p-4 border border-gray-200 rounded-xl flex flex-col gap-2">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-gray-800">{event.name}</span>
                                        <span className="text-xs text-gray-500">{event.date}</span>
                                    </div>
                                    {event.description && (
                                        <p className="text-sm text-gray-600">{event.description}</p>
                                    )}
                                    {event.rejectionReason && (
                                        <p className="text-sm text-red-600 mt-1"><strong>Reason:</strong> {event.rejectionReason}</p>
                                    )}
                                </div>
                            )) : (
                                <div className="text-center text-gray-500 py-4 col-span-2">No matching events found.</div>
                            )}
                        </div>
                    </div>
                );

            case 'users':
                const filteredUsers = getFilteredUsers();
                return (
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-xl font-bold mb-6 text-gray-800">Users List</h2>

                        { }
                        <div className="flex gap-8 border-b border-gray-200 mb-6">
                            {['all', 'organizers', 'blocked'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setUsersTab(tab)}
                                    className={`pb-3 text-sm font-bold capitalize transition-colors ${usersTab === tab
                                        ? 'border-b-2 border-black text-black'
                                        : 'text-gray-500 hover:text-black'
                                        }`}
                                >
                                    {tab === 'all' ? 'All Users' : tab === 'blocked' ? 'Blocked Users' : 'Organizers'}
                                </button>
                            ))}
                        </div>

                        { }
                        <div className="border border-gray-200 rounded-xl overflow-hidden">
                            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex text-xs font-bold text-gray-500 uppercase">
                                <span className="w-12"></span> { }
                                <span className="flex-1 px-4">User Name / Role</span>
                                <span className="w-32 text-right">Action</span>
                            </div>

                            <div className="divide-y divide-gray-100">
                                {filteredUsers.length > 0 ? filteredUsers.map(user => (
                                    <div key={user.id} className="flex items-center p-4 hover:bg-gray-50 transition-colors">
                                        <div className="w-12 flex-shrink-0">
                                            <FaUserCircle className="text-4xl text-gray-800" />
                                        </div>
                                        <div className="flex-1 px-4">
                                            <h3 className="font-bold text-gray-900 text-sm">{user.name}</h3>
                                            <p className="text-xs text-gray-500">User Role: ({user.role})</p>
                                        </div>
                                        <div className="w-32 text-right">
                                            <button
                                                onClick={() => toggleUserStatus(user.id)}
                                                className={`text-sm font-medium underline ${user.status === 'Active' ? 'text-gray-900 hover:text-red-600' : 'text-green-600 hover:text-green-800'
                                                    }`}
                                            >
                                                {user.status === 'Active' ? 'Block User' : 'Unblock User'}
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-4 text-center text-gray-500">No users found.</div>
                                )}
                            </div>
                        </div>
                    </div>
                );

            case 'categories':
                return (
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h2 className="text-xl font-bold text-gray-800">Category Management</h2>
                            <button className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800">
                                <FaPlusCircle /> Add Category
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {CATEGORIES.map(cat => (
                                <div key={cat.id} className="p-4 border border-gray-200 rounded-xl flex justify-between items-center group hover:border-black transition-colors bg-gray-50">
                                    <div>
                                        <h3 className="font-bold text-gray-900">{cat.name}</h3>
                                        <p className="text-xs text-gray-500">{cat.count} Events</p>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                        <button className="text-gray-400 hover:text-blue-600 text-sm font-medium">Edit</button>
                                        <button className="text-gray-400 hover:text-red-600 text-sm font-medium">Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'rejection-view':
                return (
                    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm max-w-3xl mx-auto">
                        <h2 className="text-2xl font-bold mb-6 text-gray-900">Events Rejection</h2>

                        <div className="border border-gray-200 rounded-2xl p-6 mb-6">
                            <div className="flex flex-col md:flex-row gap-6">
                                <div className="w-full md:w-1/3">
                                    <img
                                        src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                                        alt="Event"
                                        className="w-full h-40 object-cover rounded-xl"
                                    />
                                </div>
                                <div className="w-full md:w-2/3 space-y-2">
                                    <h3 className="text-xl font-bold text-gray-900">Event: {selectedEvent?.name}</h3>
                                    <p className="text-lg font-bold text-gray-700">Date: <span className="font-normal">15 NOV</span></p>
                                    <p className="text-lg font-bold text-gray-700">Time: <span className="font-normal">10:00 AM</span></p>
                                    <p className="text-lg font-bold text-gray-700">Location: <span className="font-normal">XYZ Stadium</span></p>
                                </div>
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="block text-lg font-normal text-gray-900 mb-2">Reason for rejection:</label>
                            <textarea
                                className="w-full h-32 p-4 border border-gray-400 rounded-none focus:border-black outline-none resize-none"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                            ></textarea>
                        </div>

                        <div className="flex justify-between gap-4">
                            <button
                                onClick={handleConfirmReject}
                                className="px-8 py-3 bg-white border border-black text-black text-lg font-medium hover:bg-gray-50 transition-colors"
                            >
                                Reject Event
                            </button>
                            <button
                                onClick={handleCancelReject}
                                className="px-8 py-3 bg-white border border-black text-black text-lg font-medium hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                );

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
                        { }
                        {activeView === 'pending' ? (
                            <div className="flex flex-col gap-8">
                                { }
                                <div className="w-full">
                                    {renderContent()}
                                </div>

                                { }
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                                        <h3 className="font-bold text-lg mb-4">Approved Events</h3>
                                        <div className="space-y-3">
                                            {APPROVED_EVENTS.map(e => (
                                                <div key={e.id} className="border border-gray-200 rounded-lg p-3 text-sm flex justify-between">
                                                    <span className="font-medium truncate">{e.name}</span>
                                                    <span className="text-gray-500 text-xs">{e.date}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                                        <h3 className="font-bold text-lg mb-4">Rejected Events</h3>
                                        <div className="space-y-3">
                                            {REJECTED_EVENTS.map(e => (
                                                <div key={e.id} className="border border-gray-200 rounded-lg p-3 text-sm flex justify-between">
                                                    <span className="font-medium truncate">{e.name}</span>
                                                    <span className="text-gray-500 text-xs">{e.date}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            renderContent()
                        )}
                    </div>
                </div>
                { }
                {viewingEvent && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl relative">
                            <button
                                onClick={closeViewDetails}
                                className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors"
                            >
                                <FaTimesCircle size={24} />
                            </button>

                            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-4">Event Details</h2>

                            <div className="space-y-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="w-full md:w-1/3">
                                        <img
                                            src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                                            alt="Event Placeholder"
                                            className="w-full h-40 object-cover rounded-xl"
                                        />
                                    </div>
                                    <div className="w-full md:w-2/3 space-y-3">
                                        <h3 className="text-xl font-bold text-gray-900">{viewingEvent.name}</h3>
                                        <p className="text-sm text-gray-500">Organized by: {viewingEvent.organizer}</p>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="block font-bold text-gray-700">Date</span>
                                                {viewingEvent.date?.split(',')[0]}
                                            </div>
                                            <div>
                                                <span className="block font-bold text-gray-700">Time</span>
                                                {viewingEvent.date?.split(',')[1]}
                                            </div>
                                            <div>
                                                <span className="block font-bold text-gray-700">Location</span>
                                                City Center Convention Hall
                                            </div>
                                            <div>
                                                <span className="block font-bold text-gray-700">Category</span>
                                                General
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-bold text-gray-800 mb-2">Description</h4>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        {viewingEvent.description || "No description provided for this event. This is a placeholder description to demonstrate the modal layout."}
                                    </p>
                                </div>

                                <div className="flex justify-end pt-4 border-t">
                                    <button
                                        onClick={closeViewDetails}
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
