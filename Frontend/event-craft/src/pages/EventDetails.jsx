// import React, { useState } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import apiService from '../services/api';
// import DashboardHeader from '../components/dashboard/DashboardHeader';
// import Sidebar from '../components/dashboard/Sidebar';
// import { FaComments, FaStar, FaInfoCircle, FaBan, FaHome, FaList, FaSearch, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
// import EventMap from '../components/EventMap';
// import { useAuth } from '../context/AuthProvider';
// import chatService from '../features/chat/api/chatService';
// import { getSidebarItems } from '../config/sidebarConfig';
// import JoinEventForm from '../components/dashboard/JoinEventForm';

// const LoginPromptModal = ({ onClose, onLogin }) => (
//     <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//         <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 transform transition-all scale-100">
//             <div className="text-center mb-6">
//                 <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                     <FaUser className="text-2xl text-gray-600" />
//                 </div>
//                 <h3 className="text-2xl font-bold text-gray-900 mb-2">Account Required</h3>
//                 <p className="text-gray-600">
//                     You need to log in or sign up to join this event. Joining allows you to receive updates and connect with organizers.
//                 </p>
//             </div>
//             <div className="flex flex-col gap-3">
//                 <button
//                     onClick={onLogin}
//                     className="w-full py-3 px-4 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
//                 >
//                     <FaSignInAlt /> Log In / Sign Up
//                 </button>
//                 <button
//                     onClick={onClose}
//                     className="w-full py-3 px-4 bg-white text-gray-700 border border-gray-300 rounded-lg font-bold hover:bg-gray-50 transition-colors"
//                 >
//                     Cancel
//                 </button>
//             </div>
//         </div>
//     </div>
// );

// const EventDetails = () => {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const [event, setEvent] = useState(null);
//     const [loading, setLoading] = useState(true);
//     React.useEffect(() => {
//         const fetchEvent = async () => {
//             try {
//                 const data = await apiService.getEventById(id);
//                 const { user } = useAuth();

//                 setEvent(data);
//             } catch (error) {
//                 console.error("Failed to fetch event details", error);
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchEvent();
//     }, [id]);
//     const userRole = 'Guest';
//     const handleJoinClick = () => {
//         if (userRole === 'Guest') {
//             setShowLoginPrompt(true);
//         } else {
//             setShowJoinModal(true);
//         }
//     };
//     const [activeView, setActiveView] = useState("event-details");
//     const [chatLoading, setChatLoading] = useState(false);
//     const [showJoinModal, setShowJoinModal] = useState(false);

//     // Get sidebar items based on user
//     const sidebarItems = getSidebarItems(user);

//     // Handle sidebar navigation - navigate to appropriate dashboard
//     const handleSidebarNavigation = (viewId) => {
//         console.log('Navigating to:', viewId, 'User role:', user?.role);

//         // If item has a path (like home, login, signup), navigate directly
//         const item = sidebarItems.find(i => i.id === viewId);
//         if (item?.path) {
//             navigate(item.path);
//             return;
//         }

//         // Otherwise, navigate to appropriate dashboard with the view
//         if (!user) {
//             navigate('/');
//             return;
//         }

//         const userRole = user.role;

//         switch (userRole) {
//             case 'Admin':
//                 navigate('/admin-dashboard', { state: { activeView: viewId } });
//                 break;

//             case 'EventOwner':
//                 navigate('/organizer-dashboard', { state: { activeView: viewId } });
//                 break;

//             case 'Participant':
//                 navigate('/user-dashboard', { state: { activeView: viewId } });
//                 break;

//             default:
//                 navigate('/');
//                 break;
//         }
//     };

//     const handleChatWithOwner = async () => {
//         if (!user) {
//             alert('Please login to chat with the event owner');
//             navigate('/login');
//             return;
//         }

//         const userId = user.user_id;

//         if (!userId) {
//             console.error('User ID not found. User object:', user);
//             alert('User information is incomplete. Please login again.');
//             navigate('/login');
//             return;
//         }

//         try {
//             setChatLoading(true);

//             const senderId = parseInt(userId);
//             const eventId = parseInt(id);

//             console.log('Starting chat - Sender ID:', senderId, 'Event ID:', eventId);

//             if (isNaN(senderId) || isNaN(eventId)) {
//                 throw new Error('Invalid user or event ID');
//             }

//             const chatGroup = await chatService.startPrivateChatWithOwner({
//                 senderId: senderId,
//                 eventId: eventId,
//             });

//             console.log('Chat group created successfully:', chatGroup);

//             // Navigate to user dashboard with chat data
//             navigate('/user-dashboard', {
//                 state: {
//                     activeView: 'private-chat',
//                     chatData: {
//                         chatGroupId: chatGroup.chat_group_id,
//                         chatType: 'private',
//                         recipientName: event.organizerName || 'Event Owner',
//                         eventName: event.eventName,
//                     }
//                 },
//             });
//         } catch (error) {
//             console.error('Failed to start chat:', error);
//             alert(error.message || 'Failed to start chat. Please try again.');
//         } finally {
//             setChatLoading(false);
//         }
//     };

//     if (!event) {
//         return (
//             <div className="flex items-center justify-center h-screen">
//                 <div className="text-center">
//                     <h2 className="text-2xl font-semibold text-gray-900 mb-2">Event not found</h2>
//                     <button
//                         onClick={() => navigate('/')}
//                         className="text-green-600 hover:text-green-700 underline"
//                     >
//                         Go back to home
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="flex h-screen overflow-hidden bg-white font-sans text-gray-900">
//             <Sidebar
//                 activeView={activeView}
//                 setActiveView={handleSidebarNavigation}
//                 menuItems={sidebarItems}
//             />

//             <main className="flex-1 flex flex-col h-screen overflow-hidden">
//                 <DashboardHeader user={user} />

//                 <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
//                     <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
//                         <div className="flex flex-col md:flex-row gap-8 mb-8">
//                             <div className="md:w-1/2">
//                                 <div className="rounded-[2rem] overflow-hidden h-80 w-full shadow-sm">
//                                     <img
//                                         src={event.eventThumbnail}
//                                         alt={event.eventName}
//                                         className="w-full h-full object-cover"
//                                     />
//                                 </div>
//                             </div>

//                             <div className="md:w-1/2 relative pt-2">
//                                 {/* Chat icon button - only for logged in users */}
//                                 {user && (
//                                     <div className="absolute top-0 right-0">
//                                         <button
//                                             onClick={handleChatWithOwner}
//                                             disabled={chatLoading}
//                                             className={`transition-all duration-200 ${chatLoading
//                                                     ? 'opacity-50 cursor-not-allowed'
//                                                     : 'hover:opacity-70 cursor-pointer'
//                                                 }`}
//                                             aria-label="Chat with event owner"
//                                             title="Chat with event owner"
//                                         >
//                                             {chatLoading ? (
//                                                 <div className="animate-spin h-7 w-7 border-2 border-black border-t-transparent rounded-full"></div>
//                                             ) : (
//                                                 <FaComments size={28} className="text-black" />
//                                             )}
//                                         </button>
//                                     </div>
//                                 )}

//                                 <h2 className="text-4xl font-light text-gray-900 mb-2">{event.eventName}</h2>
//                                 <div className="mb-4">
//                                     <span className="text-lg text-gray-600">Organizer: </span>
//                                     <span className="text-lg text-gray-900 underline cursor-pointer hover:text-gray-700">
//                                         {event.organizerName}
//                                     </span>
//                                 </div>

//                                 <div className="flex gap-1 mb-6 text-black">
//                                     {[...Array(4)].map((_, i) => (
//                                         <FaStar key={i} size={18} />
//                                     ))}
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-gray-700 mb-8">
//                                     <div>
//                                         <p className="font-medium text-gray-900 mb-1">Date:</p>
//                                         <p>{event.eventDate}</p>
//                                     </div>
//                                     <div className="flex items-start gap-2">
//                                         <FaBan className="mt-1 text-gray-400" />
//                                         <span>Pets Not Allowed</span>
//                                     </div>
//                                     <div>
//                                         <p className="font-medium text-gray-900 mb-1">Location:</p>
//                                         <p>{event.location}</p>
//                                         <p>Fulda</p>
//                                     </div>
//                                     <div className="flex items-start gap-2">
//                                         <FaInfoCircle className="mt-1 text-gray-400" />
//                                         <span>No Special Arrangements</span>
//                                     </div>
//                                 </div>

//                                 <button
//                                     onClick={handleJoinClick}
//                                     className="w-full md:w-auto px-10 py-3 border border-black text-black bg-white hover:bg-gray-50 transition-colors text-sm font-medium rounded-sm"
//                                 >
//                                     Join Event
//                                 </button>
//                             </div>
//                         </div>

//                         <div className="flex flex-col md:flex-row gap-8">
//                             <div className="md:w-1/2 border border-gray-200 p-6 rounded-lg">
//                                 <h3 className="text-lg font-normal mb-4 text-gray-800">Description:</h3>
//                                 <p className="text-sm text-gray-600 leading-relaxed">
//                                     {event.description}
//                                 </p>
//                             </div>

//                             <div className="md:w-1/2">
//                                 <div className="w-full h-full min-h-[250px] bg-gray-100 rounded-lg overflow-hidden relative z-0">
//                                     <EventMap
//                                         lat={event.coordinates ? event.coordinates[0] : 50.552}
//                                         lng={event.coordinates ? event.coordinates[1] : 9.675}
//                                         locationName={event.location}
//                                     />
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </main>

//             {/* Join Event Modal */}
//             {showJoinModal && (
//                 <JoinEventForm
//                     onClose={() => setShowJoinModal(false)}
//                     event={event}
//                 />
//             )}
//             {showLoginPrompt && (
//                 <LoginPromptModal
//                     onClose={() => setShowLoginPrompt(false)}
//                     onLogin={() => {
//                         setShowLoginPrompt(false);
//                         setShowJoinModal(true);
//                     }}
//                 />
//             )}
//         </div>
//     );
// };

// export default EventDetails;


import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import Sidebar from '../components/dashboard/Sidebar';
import { 
    FaComments, FaStar, FaInfoCircle, FaBan, FaUser, 
    FaHome, FaList, FaSearch, FaSignInAlt, FaUserPlus 
} from 'react-icons/fa';
import EventMap from '../components/EventMap';
import { useAuth } from '../context/AuthProvider';
import chatService from '../features/chat/api/chatService';
import { getSidebarItems } from '../config/sidebarConfig';
import JoinEventForm from '../components/dashboard/JoinEventForm';

const LoginPromptModal = ({ onClose, onLogin }) => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaUser className="text-2xl text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Account Required</h3>
                <p className="text-gray-600">
                    You need to log in or sign up to join this event. Joining allows you to receive updates and connect with organizers.
                </p>
            </div>
            <div className="flex flex-col gap-3">
                <button
                    onClick={onLogin}
                    className="w-full py-3 px-4 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                    <FaSignInAlt /> Log In / Sign Up
                </button>
                <button
                    onClick={onClose}
                    className="w-full py-3 px-4 bg-white text-gray-700 border border-gray-300 rounded-lg font-bold hover:bg-gray-50 transition-colors"
                >
                    Cancel
                </button>
            </div>
        </div>
    </div>
);

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth(); // ✅ Hook at top level

    // ✅ All state hooks at top
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState("event-details");
    const [chatLoading, setChatLoading] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);

    // Fetch event data
    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                const data = await apiService.getEventById(id);
                setEvent(data);
            } catch (error) {
                console.error("Failed to fetch event details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    // Get sidebar items based on user
    const sidebarItems = getSidebarItems(user);

    const handleJoinClick = () => {
        if (!user) {
            setShowLoginPrompt(true);
        } else {
            setShowJoinModal(true);
        }
    };

    const handleSidebarNavigation = (viewId) => {
        const item = sidebarItems.find(i => i.id === viewId);
        if (item?.path) {
            navigate(item.path);
            return;
        }

        if (!user) {
            navigate('/');
            return;
        }

        const userRole = user.role;

        switch (userRole) {
            case 'Admin':
                navigate('/admin-dashboard', { state: { activeView: viewId } });
                break;
            case 'EventOwner':
                navigate('/organizer-dashboard', { state: { activeView: viewId } });
                break;
            case 'Participant':
                navigate('/user-dashboard', { state: { activeView: viewId } });
                break;
            default:
                navigate('/');
                break;
        }
    };

    const handleChatWithOwner = async () => {
        if (!user) {
            alert('Please login to chat with the event owner');
            navigate('/login');
            return;
        }

        const userId = user.user_id;

        if (!userId) {
            console.error('User ID not found. User object:', user);
            alert('User information is incomplete. Please login again.');
            navigate('/login');
            return;
        }

        try {
            setChatLoading(true);

            const senderId = parseInt(userId);
            const eventId = parseInt(id);

            console.log('Starting chat - Sender ID:', senderId, 'Event ID:', eventId);

            if (isNaN(senderId) || isNaN(eventId)) {
                throw new Error('Invalid user or event ID');
            }

            const chatGroup = await chatService.startPrivateChatWithOwner({
                senderId: senderId,
                eventId: eventId,
            });

            console.log('Chat group created successfully:', chatGroup);

            navigate('/user-dashboard', {
                state: {
                    activeView: 'private-chat',
                    chatData: {
                        chatGroupId: chatGroup.chat_group_id,
                        chatType: 'private',
                        recipientName: event.organizerName || 'Event Owner',
                        eventName: event.eventName,
                    }
                },
            });
        } catch (error) {
            console.error('Failed to start chat:', error);
            alert(error.message || 'Failed to start chat. Please try again.');
        } finally {
            setChatLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading event details...</p>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Event not found</h2>
                    <button
                        onClick={() => navigate('/')}
                        className="text-green-600 hover:text-green-700 underline"
                    >
                        Go back to home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden bg-white font-sans text-gray-900">
            <Sidebar
                activeView={activeView}
                setActiveView={handleSidebarNavigation}
                menuItems={sidebarItems}
            />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader user={user} />

                <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
                    <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
                        <div className="flex flex-col md:flex-row gap-8 mb-8">
                            <div className="md:w-1/2">
                                <div className="rounded-[2rem] overflow-hidden h-80 w-full shadow-sm">
                                    <img
                                        src={event.eventThumbnail}
                                        alt={event.eventName}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/400x300?text=Event+Image';
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="md:w-1/2 relative pt-2">
                                {user && (
                                    <div className="absolute top-0 right-0">
                                        <button
                                            onClick={handleChatWithOwner}
                                            disabled={chatLoading}
                                            className={`transition-all duration-200 ${
                                                chatLoading
                                                    ? 'opacity-50 cursor-not-allowed'
                                                    : 'hover:opacity-70 cursor-pointer'
                                            }`}
                                            aria-label="Chat with event owner"
                                            title="Chat with event owner"
                                        >
                                            {chatLoading ? (
                                                <div className="animate-spin h-7 w-7 border-2 border-black border-t-transparent rounded-full"></div>
                                            ) : (
                                                <FaComments size={28} className="text-black" />
                                            )}
                                        </button>
                                    </div>
                                )}

                                <h2 className="text-4xl font-light text-gray-900 mb-2 pr-12">
                                    {event.eventName}
                                </h2>
                                <div className="mb-4">
                                    <span className="text-lg text-gray-600">Organizer: </span>
                                    <span className="text-lg text-gray-900 underline cursor-pointer hover:text-gray-700">
                                        {event.organizerName || 'Unknown'}
                                    </span>
                                </div>

                                <div className="flex gap-1 mb-6 text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <FaStar 
                                            key={i} 
                                            size={18} 
                                            className={i < 4 ? 'text-yellow-400' : 'text-gray-300'} 
                                        />
                                    ))}
                                </div>

                                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-gray-700 mb-8">
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Date:</p>
                                        <p>{event.eventDate || 'TBA'}</p>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <FaBan className="mt-1 text-gray-400" />
                                        <span>Pets Not Allowed</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Location:</p>
                                        <p>{event.location || 'TBA'}</p>
                                        <p className="text-gray-500">Fulda</p>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <FaInfoCircle className="mt-1 text-gray-400" />
                                        <span>No Special Arrangements</span>
                                    </div>
                                </div>

                                <button
                                    onClick={handleJoinClick}
                                    className="w-full md:w-auto px-10 py-3 border-2 border-black text-black bg-white hover:bg-black hover:text-white transition-all text-sm font-medium rounded-md"
                                >
                                    Join Event
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8">
                            <div className="md:w-1/2 border border-gray-200 p-6 rounded-lg bg-gray-50">
                                <h3 className="text-lg font-semibold mb-4 text-gray-900">Description:</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {event.description || 'No description available.'}
                                </p>
                            </div>

                            <div className="md:w-1/2">
                                <div className="w-full h-full min-h-[250px] bg-gray-100 rounded-lg overflow-hidden relative z-0">
                                    <EventMap
                                        lat={event.coordinates ? event.coordinates[0] : event.latitude || 50.552}
                                        lng={event.coordinates ? event.coordinates[1] : event.longitude || 9.675}
                                        locationName={event.location || 'Event Location'}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Join Event Modal */}
            {showJoinModal && (
                <JoinEventForm
                    onClose={() => setShowJoinModal(false)}
                    event={event}
                />
            )}

            {/* Login Prompt Modal */}
            {showLoginPrompt && (
                <LoginPromptModal
                    onClose={() => setShowLoginPrompt(false)}
                    onLogin={() => {
                        setShowLoginPrompt(false);
                        navigate('/login');
                    }}
                />
            )}
        </div>
    );
};

export default EventDetails;
