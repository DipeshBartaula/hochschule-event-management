import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import Sidebar from '../../components/dashboard/Sidebar';
import { FaHome, FaCalendarAlt, FaComments, FaCoffee, FaUser, FaUsers } from 'react-icons/fa';
import chatService from '../../features/chat/api/chatService';

const InboxPage = () => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { user } = useAuth();

    const userMenuItems = [
        { id: "home", label: "Home", icon: <FaHome />, path: "/" },
        { id: "my-events", label: "My Events", icon: <FaCalendarAlt />, path: "/user-dashboard?view=my-events" },
        { id: "event-chats", label: "Event Chats", icon: <FaComments />, path: "/inbox" },
        { id: "coffee", label: "Coffee Buddies", icon: <FaCoffee />, path: "/user-dashboard?view=coffee" },
    ];

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        loadInbox();
    }, [user]);

    const loadInbox = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const userId = user.user_id;
            const inbox = await chatService.getUserInbox(userId);
            console.log('Inbox loaded:', inbox);
            
            if (Array.isArray(inbox)) {
                setConversations(inbox);
            } else {
                setConversations([]);
            }
        } catch (error) {
            console.error('Failed to load inbox:', error);
            setError(error.message || 'Failed to load conversations');
            setConversations([]);
        } finally {
            setLoading(false);
        }
    };

    const openChat = (conversation) => {
        try {
            const isPrivate = conversation.type === 'Private';
            const isEvent = conversation.type === 'Event';
            
            navigate(`/chat/${conversation.chat_group_id}`, {
                state: {
                    chatType: isPrivate ? 'private' : 'group',
                    chatGroupId: conversation.chat_group_id,
                    recipientName: conversation.title || (isPrivate ? 'Private Chat' : 'Group Chat'),
                    eventName: isEvent ? conversation.title : null,
                },
            });
        } catch (error) {
            console.error('Error opening chat:', error);
        }
    };

    const formatTime = (timestamp) => {
        try {
            if (!timestamp) return '';
            
            const date = new Date(timestamp);
            if (isNaN(date.getTime())) return '';
            
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins}m ago`;
            if (diffHours < 24) return `${diffHours}h ago`;
            if (diffDays < 7) return `${diffDays}d ago`;
            return date.toLocaleDateString();
        } catch (error) {
            return '';
        }
    };

    const safeString = (value, fallback = '') => {
        if (value === null || value === undefined) return fallback;
        if (typeof value === 'string') return value;
        if (typeof value === 'number') return String(value);
        return fallback;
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

                <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    <div className="max-w-4xl mx-auto">
                        <h1 className="text-2xl font-semibold text-gray-900 mb-6">
                            Messages
                        </h1>

                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                            </div>
                        ) : error ? (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                                <p className="text-red-600 mb-2">Error loading conversations</p>
                                <p className="text-sm text-red-500">{error}</p>
                                <button 
                                    onClick={loadInbox}
                                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                                <FaComments size={48} className="mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500">No conversations yet</p>
                                <p className="text-sm text-gray-400 mt-2">
                                    Start chatting with event owners from event details pages
                                </p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
                                {conversations.map((conv) => {
                                    try {
                                        const isPrivate = conv.type === 'Private';
                                        const isEvent = conv.type === 'Event';
                                        
                                        const displayName = safeString(conv.title, isPrivate ? 'Private Chat' : 'Group Chat');
                                        
                                        
                                        let lastMessage = 'No messages yet';
                                        let lastMessageTime = conv.created_at;
                                        
                                        if (conv.last_message) {
                                            if (typeof conv.last_message === 'object' && conv.last_message.content) {
                                                lastMessage = conv.last_message.content;
                                                lastMessageTime = conv.last_message.timestamp || lastMessageTime;
                                            } else if (typeof conv.last_message === 'string' && conv.last_message.trim() !== '') {
                                                lastMessage = conv.last_message;
                                            }
                                        }
                                        
                                        return (
                                            <div
                                                key={conv.chat_group_id}
                                                onClick={() => openChat(conv)}
                                                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="flex-shrink-0">
                                                        {isEvent ? (
                                                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                                                            <FaUsers className="text-green-600" size={20} />
                                                        </div>
                                                         ) : (
                                                            <div className="w-12 h-12 rounded-full bg-cyan-100 flex items-center justify-center">
                                                            <FaUser className="text-cyan-700" size={20} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between mb-1">
                                                            <div className="flex-1 min-w-0">
                                                                <h3 className="text-sm font-semibold text-gray-900 truncate">
                                                                    {displayName}
                                                                </h3>
                                                                <p className="text-xs text-gray-500 mt-0.5">
                                                                    {isEvent ? 'Group Chat' : 'Private Chat'}
                                                                </p>
                                                            </div>
                                                            
                                                            <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                                                                {formatTime(lastMessageTime)}
                                                            </span>
                                                        </div>
                                                        
                                                        <p className={`text-sm truncate mt-1 ${
                                                            lastMessage === 'No messages yet' 
                                                                ? 'text-gray-400 italic' 
                                                                : 'text-gray-600'
                                                        }`}>
                                                            {lastMessage}
                                                        </p>
                                                    </div>

                                                    {conv.unread_count > 0 && (
                                                        <div className="flex-shrink-0">
                                                            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 text-xs font-semibold text-white bg-green-500 rounded-full">
                                                                {conv.unread_count}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    } catch (error) {
                                        console.error('Error rendering conversation:', conv, error);
                                        return null;
                                    }
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default InboxPage;
