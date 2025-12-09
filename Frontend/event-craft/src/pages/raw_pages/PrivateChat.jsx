import React, { useEffect, useState, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import Sidebar from '../../components/dashboard/Sidebar';
import { FaHome, FaCalendarAlt, FaComments, FaCoffee, FaPaperPlane, FaArrowLeft } from 'react-icons/fa';
import chatService from '../../features/chat/api/chatService';

const PrivateChat = () => {
    const { chatGroupId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const { recipientName, eventName } = location.state || {};
    
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const userMenuItems = [
        { id: "home", label: "Home", icon: <FaHome />, path: "/" },
        { id: "my-events", label: "My Events", icon: <FaCalendarAlt />, path: "/user-dashboard?view=my-events" },
        { id: "event-chats", label: "Event Chats", icon: <FaComments />, path: "/inbox" },
        { id: "coffee", label: "Coffee Buddies", icon: <FaCoffee />, path: "/user-dashboard?view=coffee" },
    ];

    useEffect(() => {
        if (!user || !chatGroupId) {
            navigate('/login');
            return;
        }

        chatService.connect();

        chatService.joinGroup({
            userId: user.user_id,
            groupId: parseInt(chatGroupId),
        });

        const handleNewMessage = (message) => {
            console.log('New message received:', message);
            setMessages((prev) => [...prev, message]);
        };

        const handleUnreadMessages = (unreadMessages) => {
            console.log('Unread messages received:', unreadMessages);
            setMessages(unreadMessages);
            setLoading(false);
        };

        chatService.onNewMessage(handleNewMessage);
        chatService.onUnreadMessages(handleUnreadMessages);

        return () => {
            chatService.offNewMessage(handleNewMessage);
            chatService.offUnreadMessages(handleUnreadMessages);
        };
    }, [chatGroupId, user, navigate]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        
        if (!newMessage.trim()) return;

        chatService.sendMessage({
            groupId: parseInt(chatGroupId),
            content: newMessage.trim(),
            senderId: user.user_id,
        });

        setNewMessage('');
    };

    const formatTime = (timestamp) => {
        try {
            if (!timestamp) {
                return '';
            }
            
            const date = new Date(timestamp);
            
            if (isNaN(date.getTime())) {
                console.error('Invalid timestamp:', timestamp);
                return '';
            }
            
            // Format as HH:MM (24-hour format)
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            
            return `${hours}:${minutes}`;
        } catch (error) {
            console.error('Error formatting time:', error, timestamp);
            return '';
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-white">
            <Sidebar
                activeView="event-chats"
                setActiveView={() => {}}
                menuItems={userMenuItems}
            />

            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <DashboardHeader user={user} />

                <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
                    {/* Chat Header */}
                    <div className="bg-white border-b border-gray-200 px-6 py-4">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate('/inbox')}
                                className="text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <FaArrowLeft size={20} />
                            </button>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {recipientName || 'Private Chat'}
                                </h2>
                                {eventName && (
                                    <p className="text-sm text-gray-500">
                                        Regarding: {eventName}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Messages Container */}
                    <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50">
                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-gray-500">No messages yet. Start the conversation!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {messages.map((msg) => {
                                    const isOwnMessage = msg.sender_id === user.user_id;
                                    
                                    // Use 'timestamp' field from backend (fallback to created_at)
                                    const messageTime = msg.timestamp || msg.created_at;
                                    
                                    return (
                                        <div
                                            key={msg.message_id || msg.id}
                                            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow-sm ${
                                                    isOwnMessage
                                                        ? 'bg-green-500 text-white'
                                                        : 'bg-white text-gray-900 border border-gray-200'
                                                }`}
                                            >
                                                <p className="text-sm break-words">{msg.content}</p>
                                                {messageTime && formatTime(messageTime) && (
                                                    <span className={`text-xs block mt-1 ${
                                                        isOwnMessage ? 'text-green-100' : 'text-gray-500'
                                                    }`}>
                                                        {formatTime(messageTime)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>
                        )}
                    </div>

                    {/* Message Input */}
                    <div className="bg-white border-t border-gray-200 px-6 py-4">
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Write a message..."
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                autoFocus
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                Send
                                <FaPaperPlane size={14} />
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PrivateChat;
