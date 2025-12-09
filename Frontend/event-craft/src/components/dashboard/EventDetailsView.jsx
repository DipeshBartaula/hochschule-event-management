import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaComments, FaStar, FaInfoCircle, FaBan } from 'react-icons/fa';
import EventMap from '../EventMap';
import chatService from '../../features/chat/api/chatService';

const EventDetailsView = ({ event, user }) => {
    const [chatLoading, setChatLoading] = useState(false);
    const navigate = useNavigate();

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
            const eventId = parseInt(event.id);

            console.log('Starting chat - Sender ID:', senderId, 'Event ID:', eventId);

            if (isNaN(senderId) || isNaN(eventId)) {
                throw new Error('Invalid user or event ID');
            }
            
            const chatGroup = await chatService.startPrivateChatWithOwner({
                senderId: senderId,
                eventId: eventId,
            });

            console.log('Chat group created successfully:', chatGroup);

            navigate(`/chat/${chatGroup.chat_group_id}`, {
                state: {
                    chatType: 'private',
                    chatGroupId: chatGroup.chat_group_id,
                    eventId: eventId,
                    recipientName: event.organizerName || 'Event Owner',
                    eventName: event.eventName,
                },
            });
        } catch (error) {
            console.error('Failed to start chat:', error);
            alert(error.message || 'Failed to start chat. Please try again.');
        } finally {
            setChatLoading(false);
        }
    };

    const handleJoinEvent = () => {
        if (!user) {
            alert('Please login to join this event');
            navigate('/login');
            return;
        }
        // Add your join event logic here
        console.log('Joining event:', event.id);
        alert('Event join functionality coming soon!');
    };

    return (
        <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
            <div className="flex flex-col md:flex-row gap-8 mb-8">
                {/* Event Image */}
                <div className="md:w-1/2">
                    <div className="rounded-[2rem] overflow-hidden h-80 w-full shadow-sm">
                        <img
                            src={event.eventThumbnail}
                            alt={event.eventName}
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Event Details */}
                <div className="md:w-1/2 relative pt-2">
                    {/* Chat Button */}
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

                    <h2 className="text-4xl font-light text-gray-900 mb-2">{event.eventName}</h2>
                    
                    <div className="mb-4">
                        <span className="text-lg text-gray-600">Organizer: </span>
                        <span className="text-lg text-gray-900 underline cursor-pointer hover:text-gray-700">
                            {event.organizerName}
                        </span>
                    </div>

                    {/* Rating */}
                    <div className="flex gap-1 mb-6 text-black">
                        {[...Array(4)].map((_, i) => (
                            <FaStar key={i} size={18} />
                        ))}
                    </div>

                    {/* Event Info Grid */}
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-gray-700 mb-8">
                        <div>
                            <p className="font-medium text-gray-900 mb-1">Date:</p>
                            <p>{event.eventDate}</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <FaBan className="mt-1 text-gray-400" />
                            <span>Pets Not Allowed</span>
                        </div>
                        <div>
                            <p className="font-medium text-gray-900 mb-1">Location:</p>
                            <p>{event.location}</p>
                            <p>Fulda</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <FaInfoCircle className="mt-1 text-gray-400" />
                            <span>No Special Arrangements</span>
                        </div>
                    </div>

                    {/* Join Button */}
                    <button 
                        onClick={handleJoinEvent}
                        className="w-full md:w-auto px-10 py-3 border border-black text-black bg-white hover:bg-gray-50 transition-colors text-sm font-medium rounded-sm"
                    >
                        Join Event
                    </button>
                </div>
            </div>

            {/* Description and Map Section */}
            <div className="flex flex-col md:flex-row gap-8">
                {/* Description */}
                <div className="md:w-1/2 border border-gray-200 p-6 rounded-lg">
                    <h3 className="text-lg font-normal mb-4 text-gray-800">Description:</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        {event.description}
                    </p>
                </div>

                {/* Map */}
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
    );
};

export default EventDetailsView;
