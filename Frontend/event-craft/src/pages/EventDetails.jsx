import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import Sidebar from '../components/dashboard/Sidebar';
import { FaComments, FaStar, FaInfoCircle, FaBan, FaHome, FaList, FaSearch, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import EventMap from '../components/EventMap';
import { useAuth } from '../context/AuthProvider';
import chatService from '../features/chat/api/chatService';
import { getSidebarItems } from '../config/sidebarConfig';
import JoinEventForm from '../components/dashboard/JoinEventForm';
import LoginPromptModal from '../components/dashboard/LoginPromptModal';
import { useEvents } from '../context/EventContext';
import Swal from 'sweetalert2';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { events, joinedEvents } = useEvents();
    const event = events.find(e => e.eventId === parseInt(id));
    console.log('Event in details:', event);
    const { user } = useAuth();

    // Check if user has already joined
    const isJoined = joinedEvents?.some(j => j.eventId === parseInt(id));

    const [activeView, setActiveView] = useState("event-details");
    const [chatLoading, setChatLoading] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);


    const sidebarItems = getSidebarItems(user);


    const handleSidebarNavigation = (viewId) => {
        console.log('Navigating to:', viewId, 'User role:', user?.role);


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
            Swal.fire({
                title: 'Login Required',
                text: 'Please login to chat with the event owner',
                icon: 'info',
                confirmButtonColor: '#000000'
            }).then(() => {
                navigate('/login');
            });
            return;
        }

        // block chatting with yourself
        if (user.role === 'EventOwner') {
            Swal.fire({
                icon: 'info',
                title: 'You cannot chat with yourself',
                text: 'Please open the chat from Chats/Messages.',
                confirmButtonColor: '#008000',   // green
                confirmButtonText: 'OK',
                background: '#ffffff',
                color: '#000000',
            });
            return;
        }

        const userId = user.user_id;

        if (!userId) {
            console.error('User ID not found. User object:', user);
            Swal.fire({
                title: 'User Error',
                text: 'User information is incomplete. Please login again.',
                icon: 'error',
                confirmButtonColor: '#000000'
            }).then(() => {
                navigate('/login');
            });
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
                    targetChatId: chatGroup.chat_group_id,
                    chatData: {
                        chatGroupId: chatGroup.chat_group_id,
                        chatType: 'private',
                        recipientName: event.organizerName || 'Event Owner',
                        eventName: event.eventName,
                    }
                },
                replace: true
            });
        } catch (error) {
            console.error('Failed to start chat:', error);
            Swal.fire({
                title: 'Chat Error',
                text: error.message || 'Failed to start chat. Please try again.',
                icon: 'error',
                confirmButtonColor: '#000000'
            });
        } finally {
            setChatLoading(false);
        }
    };

    if (!event) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Event not found</h2>
                    <button
                        onClick={() => navigate('/')}
                        className="text-green-600 cursor-pointer hover:text-green-700 underline"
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
                                    />
                                </div>
                            </div>

                            <div className="md:w-1/2 relative pt-2">
                                {user && (
                                    <div className="absolute top-0 right-0">
                                        <button
                                            onClick={handleChatWithOwner}
                                            disabled={chatLoading}
                                            className={`transition-all cursor-pointer duration-200 ${chatLoading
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

                                <h2 className="text-4xl font-light text-gray-900 mb-2">{event.eventName}</h2>
                                <div className="mb-4">
                                    <span className="text-lg text-gray-600">Organizer: </span>
                                    <span className="text-lg text-gray-900 underline cursor-pointer hover:text-gray-700">
                                        {event.organizerName ?? "Event Owner"}
                                    </span>
                                </div>

                                <div className="flex gap-1 mb-6 text-black">
                                    {[...Array(4)].map((_, i) => (
                                        <FaStar key={i} size={18} />
                                    ))}
                                </div>

                                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-gray-700 mb-8">
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Date:</p>
                                        <p>{event.eventDate}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Time:</p>
                                        <p>
                                            {event.eventStartTime} – {event.eventEndTime}
                                        </p>
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex gap-2 items-start">
                                            <FaBan className="mt-1 text-gray-400" />
                                            <span>{event.petsAllowed}</span>
                                        </div>
                                        <div className="flex gap-2 items-start">
                                            <FaInfoCircle className="mt-1 text-gray-400" />
                                            <span>{event.specialArrangements}</span>
                                        </div>
                                        <div className="flex gap-2 items-start">
                                            <FaInfoCircle className="mt-1 text-gray-400" />
                                            <span>{event.maxParticipants}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 mb-1">Location:</p>
                                        <p>{event.location}</p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => {
                                        if (isJoined) return;

                                        if (!user) {
                                            setShowLoginPrompt(true);
                                            return;
                                        }
                                        if (user.role === 'EventOwner') {
                                            Swal.fire({
                                                icon: 'info',
                                                title: 'You are the organizer',
                                                text: 'Event owners cannot join their own event as participants.',
                                                confirmButtonColor: '#008000',
                                                confirmButtonText: 'OK',
                                                background: '#ffffff',
                                                color: '#000000',
                                            });
                                            return;
                                        }
                                        setShowJoinModal(true);
                                    }}
                                    disabled={isJoined}
                                    className={`w-full md:w-auto px-10 py-3 cursor-pointer border border-black font-medium rounded-sm transition-colors text-sm ${isJoined
                                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300'
                                        : 'text-black bg-white hover:bg-gray-50'
                                        }`}
                                >
                                    {isJoined ? 'Already Joined' : 'Join Event'}
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8">
                            <div className="md:w-1/2 border border-gray-200 p-6 rounded-lg">
                                <h3 className="text-lg font-normal mb-4 text-gray-800">Description:</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {event.eventDescription}
                                </p>
                            </div>

                            <div className="md:w-1/2">
                                <div className="w-full h-full min-h-[250px] bg-gray-100 rounded-lg overflow-hidden relative z-0">
                                    <EventMap
                                        lat={event.coordinates ? event.coordinates[0] : 50.552}
                                        lng={event.coordinates ? event.coordinates[1] : 9.675}
                                        locationName={event.location}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            { }
            {showJoinModal && (
                <JoinEventForm
                    onClose={() => setShowJoinModal(false)}
                    event={event}
                />
            )}

            { }
            {showLoginPrompt && (
                <LoginPromptModal
                    onClose={() => setShowLoginPrompt(false)}
                />
            )}
        </div>
    );
};

export default EventDetails;
