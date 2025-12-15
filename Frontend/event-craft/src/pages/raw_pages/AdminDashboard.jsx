// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaTimesCircle as FaTimesCircleIcon } from 'react-icons/fa';
// import Sidebar from '../components/dashboard/Sidebar';
// import DashboardHeader from '../components/dashboard/DashboardHeader';
// import { useEvents } from '../context/EventContext';
// import { useAuth } from '../context/AuthProvider';
// import AdminEventList from '../components/admin/AdminEventList';
// import UsersManagement from '../components/admin/UsersManagement';
// import CategoryManagement from '../components/admin/CategoryManagement';
// import RejectionModal from '../components/admin/RejectionModal';
// import { getSidebarItems } from '../config/sidebarConfig';

// const USERS_LIST = [
//     { id: 1, name: "Alice Organizer", role: "EventOwner", email: "alice@example.com", status: "Active" },
//     { id: 2, name: "Bob User", role: "Participant", email: "bob@example.com", status: "Active" },
//     { id: 3, name: "Charlie Admin", role: "Admin", email: "charlie@example.com", status: "Active" },
//     { id: 4, name: "Dave Spammer", role: "Participant", email: "dave@spam.com", status: "Blocked" },
//     { id: 5, name: "Eve Planner", role: "EventOwner", email: "eve@example.com", status: "Active" },
// ];

// const CATEGORIES = [
//     { id: 1, name: "Sports", count: 12 },
//     { id: 2, name: "Arts", count: 8 },
//     { id: 3, name: "Technology", count: 15 },
//     { id: 4, name: "Music", count: 10 },
// ];

// const AdminDashboard = () => {
//     const navigate = useNavigate();
//     const { user, logout } = useAuth();
//     const { events, approveEvent, rejectEvent, loading } = useEvents();

//     const [activeView, setActiveView] = useState('pending');
//     const [selectedEvent, setSelectedEvent] = useState(null);
//     const [viewingEvent, setViewingEvent] = useState(null);
//     const [searchTerm, setSearchTerm] = useState("");
//     const [usersList, setUsersList] = useState(USERS_LIST);
//     const [categories, setCategories] = useState(CATEGORIES);
//     const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//     const openSidebar = () => setIsSidebarOpen(true);
//     const closeSidebar = () => setIsSidebarOpen(false);

//     const sidebarItems = getSidebarItems(user);

//     useEffect(() => {
//         if (user && user.role !== 'Admin') {
//             alert('Unauthorized access. Admins only.');
//             navigate('/');
//         }
//     }, [user, navigate]);

//     const pendingEvents = events?.filter(e => e.status === 'Pending' || !e.status) || [];
//     const approvedEvents = events?.filter(e => e.status === 'Approved') || [];
//     const rejectedEvents = events?.filter(e => e.status === 'Rejected') || [];

//     const filterBySearch = (items, key = 'eventName') => {
//         if (!searchTerm || !items) return items || [];
//         return items.filter(item => {
//             const val = item[key] || item.name || '';
//             return val.toLowerCase().includes(searchTerm.toLowerCase());
//         });
//     };

//     const handleApproveEvent = async (eventId) => {
//         try {
//             await approveEvent(eventId);
//             alert('Event approved successfully!');
//         } catch (error) {
//             console.error('Failed to approve event:', error);
//             alert('Failed to approve event. Please try again.');
//         }
//     };

//     const handleRejectClick = (event) => {
//         setSelectedEvent(event);
//     };

//     const handleConfirmReject = async (eventId, reason) => {
//         try {
//             await rejectEvent(eventId, reason);
//             alert(`Event rejected: ${reason}`);
//             setSelectedEvent(null);
//         } catch (error) {
//             console.error('Failed to reject event:', error);
//             alert('Failed to reject event. Please try again.');
//         }
//     };

//     const handleCancelReject = () => {
//         setSelectedEvent(null);
//     };

//     const handleViewDetails = (event) => {
//         setViewingEvent(event);
//     };

//     const toggleUserStatus = (userId) => {
//         setUsersList(prevUsers =>
//             prevUsers.map(user =>
//                 user.id === userId
//                     ? { ...user, status: user.status === 'Active' ? 'Blocked' : 'Active' }
//                     : user
//             )
//         );
//     };

//     const handleDeleteUser = (userId) => {
//         if (window.confirm('Are you sure you want to delete this user?')) {
//             setUsersList(prevUsers => prevUsers.filter(user => user.id !== userId));
//             alert('User deleted successfully');
//         }
//     };

//     const handleAddCategory = (newCategory) => {
//         const category = {
//             id: categories.length + 1,
//             name: newCategory,
//             count: 0
//         };
//         setCategories(prev => [...prev, category]);
//     };

//     const handleDeleteCategory = (categoryId) => {
//         if (window.confirm('Are you sure you want to delete this category?')) {
//             setCategories(prev => prev.filter(cat => cat.id !== categoryId));
//         }
//     };

//     const handleLogout = () => {
//         if (window.confirm('Are you sure you want to log out?')) {
//             if (logout) {
//                 logout();
//             } else {
//                 localStorage.removeItem('token');
//                 localStorage.removeItem('user');
//             }
//             navigate('/');
//         }
//     };

//     const handleSidebarNavigation = (viewId) => {
//         const item = sidebarItems.find(i => i.id === viewId);

//         if (item?.action === 'logout') {
//             handleLogout();
//             return;
//         }

//         if (item?.path) {
//             navigate(item.path);
//             return;
//         }

//         setActiveView(viewId);
//     };

//     const renderContent = () => {
//         if (loading) {
//             return (
//                 <div className="flex items-center justify-center py-16">
//                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
//                 </div>
//             );
//         }

//         switch (activeView) {
//             case 'pending':
//                 return (
//                     <AdminEventList
//                         events={filterBySearch(pendingEvents)}
//                         activeView="pending"
//                         onApprove={handleApproveEvent}
//                         onRejectClick={handleRejectClick}
//                         onViewDetails={handleViewDetails}
//                     />
//                 );

//             case 'approved':
//                 return (
//                     <AdminEventList
//                         events={filterBySearch(approvedEvents)}
//                         activeView="approved"
//                         onViewDetails={handleViewDetails}
//                     />
//                 );

//             case 'rejected':
//                 return (
//                     <AdminEventList
//                         events={filterBySearch(rejectedEvents)}
//                         activeView="rejected"
//                         onViewDetails={handleViewDetails}
//                     />
//                 );

//             case 'users':
//                 return (
//                     <UsersManagement
//                         users={filterBySearch(usersList, 'name')}
//                         onToggleStatus={toggleUserStatus}
//                         onDeleteUser={handleDeleteUser}
//                     />
//                 );

//             case 'categories':
//                 return (
//                     <CategoryManagement
//                         categories={categories}
//                         onAddCategory={handleAddCategory}
//                         onDeleteCategory={handleDeleteCategory}
//                     />
//                 );

//             case 'analytics':
//                 return (
//                     <div className="bg-white rounded-2xl p-8 border border-gray-200">
//                         <h2 className="text-2xl font-bold mb-4">System Analytics</h2>
//                         <p className="text-gray-500">Analytics dashboard coming soon...</p>
//                     </div>
//                 );

//             default:
//                 return (
//                     <div className="p-10 text-center text-gray-500">
//                         <p className="text-lg">View Not Found</p>
//                     </div>
//                 );
//         }
//     };

//     if (!user) {
//         return (
//             <div className="flex items-center justify-center h-screen">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
//             </div>
//         );
//     }

//     return (
//         <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
//             <Sidebar
//                 activeView={activeView}
//                 setActiveView={handleSidebarNavigation}
//                 menuItems={sidebarItems}
//                 isOpen={isSidebarOpen}
//                 onClose={closeSidebar}
//             />

//             <main className="flex-1 flex flex-col h-screen overflow-hidden">
//                 <DashboardHeader
//                     user={user}
//                     searchTerm={searchTerm}
//                     onSearchChange={setSearchTerm}
//                     onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
//                 />

//                 <div className="flex-1 overflow-y-auto p-8">
//                     <div className="mb-8">
//                         <h1 className="text-3xl font-light text-gray-900">Admin Dashboard</h1>
//                         <p className="text-gray-500 mt-2">
//                             Manage events, users, and categories
//                         </p>
//                     </div>

//                     <div className="max-w-7xl mx-auto">
//                         {renderContent()}
//                     </div>
//                 </div>
//             </main>

//             {selectedEvent && (
//                 <RejectionModal
//                     event={selectedEvent}
//                     onConfirm={handleConfirmReject}
//                     onCancel={handleCancelReject}
//                 />
//             )}

//             {viewingEvent && (
//                 <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
//                     <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
//                         <button
//                             onClick={() => setViewingEvent(null)}
//                             className="absolute top-4 cursor-pointer right-4 text-gray-400 hover:text-black transition-colors"
//                             aria-label="Close modal"
//                         >
//                             <FaTimesCircleIcon size={24} />
//                         </button>

//                         <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-4">
//                             Event Details
//                         </h2>

//                         <div className="space-y-6">
//                             <div className="flex flex-col md:flex-row gap-6">
//                                 <div className="w-full md:w-1/3">
//                                     <img
//                                         src={viewingEvent.eventThumbnail || 'https://via.placeholder.com/400x300?text=Event'}
//                                         alt={viewingEvent.eventName}
//                                         className="w-full h-40 object-cover rounded-xl"
//                                         onError={(e) => {
//                                             e.target.src = 'https://via.placeholder.com/400x300?text=Event';
//                                         }}
//                                     />
//                                 </div>

//                                 <div className="w-full md:w-2/3 space-y-3">
//                                     <h3 className="text-xl font-bold text-gray-900">
//                                         {viewingEvent.eventName}
//                                     </h3>

//                                     <div className="grid grid-cols-2 gap-4 text-sm">
//                                         <div>
//                                             <span className="block font-bold text-gray-700">Date</span>
//                                             <span className="text-gray-600">{viewingEvent.eventDate}</span>
//                                         </div>
//                                         <div>
//                                             <span className="block font-bold text-gray-700">Location</span>
//                                             <span className="text-gray-600">{viewingEvent.location}</span>
//                                         </div>
//                                         <div>
//                                             <span className="block font-bold text-gray-700">Category</span>
//                                             <span className="text-gray-600">{viewingEvent.category}</span>
//                                         </div>
//                                         <div>
//                                             <span className="block font-bold text-gray-700">Organizer</span>
//                                             <span className="text-gray-600">
//                                                 {viewingEvent.organizerName || 'Unknown'}
//                                             </span>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div>
//                                 <h4 className="font-bold text-gray-800 mb-2">Description</h4>
//                                 <p className="text-gray-600 text-sm leading-relaxed">
//                                     {viewingEvent.description || "No description provided."}
//                                 </p>
//                             </div>

//                             {viewingEvent.rejectionReason && (
//                                 <div className="bg-red-50 border border-red-200 rounded-lg p-4">
//                                     <h4 className="font-bold text-red-800 mb-2">Rejection Reason</h4>
//                                     <p className="text-red-600 text-sm">
//                                         {viewingEvent.rejectionReason}
//                                     </p>
//                                 </div>
//                             )}

//                             <div className="flex justify-end gap-3 pt-4 border-t">
//                                 {(viewingEvent.status === 'Pending' || !viewingEvent.status) && (
//                                     <>
//                                         <button
//                                             onClick={() => {
//                                                 handleApproveEvent(viewingEvent.eventId || viewingEvent.id);
//                                                 setViewingEvent(null);
//                                             }}
//                                             className="px-6 py-2 cursor-pointer bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
//                                         >
//                                             Approve
//                                         </button>
//                                         <button
//                                             onClick={() => {
//                                                 setViewingEvent(null);
//                                                 handleRejectClick(viewingEvent);
//                                             }}
//                                             className="px-6 py-2 cursor-pointer bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition-colors"
//                                         >
//                                             Reject
//                                         </button>
//                                     </>
//                                 )}
//                                 <button
//                                     onClick={() => setViewingEvent(null)}
//                                     className="px-6 py-2 cursor-pointer bg-gray-200 text-gray-800 rounded-lg font-bold hover:bg-gray-300 transition-colors"
//                                 >
//                                     Close
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default AdminDashboard;
