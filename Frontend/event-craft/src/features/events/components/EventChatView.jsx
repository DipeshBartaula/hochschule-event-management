import React, { useState, useEffect, useRef } from 'react';
import { FaPaperPlane, FaArrowLeft } from 'react-icons/fa';
import chatService from '../../chat/api/chatService';

const EventChatView = ({ user, eventId, eventName, onBack }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const hasJoinedRef = useRef(false);

    useEffect(() => {
        if (!user || !eventId) {
            setLoading(false);
            setError('Missing user or event information');
            return;
        }

        const initChat = async () => {
            try {
                console.log('Initializing chat for event:', eventId, 'user:', user.user_id);

                // Connect to socket
                chatService.connect();

                // Small delay to ensure connection
                await new Promise(resolve => setTimeout(resolve, 100));

                // Join group only once
                if (!hasJoinedRef.current) {
                    chatService.joinGroup({
                        userId: user.user_id,
                        groupId: parseInt(eventId),
                    });
                    hasJoinedRef.current = true;
                }

                // Set a timeout to stop loading if no response
                const loadingTimeout = setTimeout(() => {
                    console.log('Loading timeout - setting empty messages');
                    setMessages([]);
                    setLoading(false);
                }, 5000);

                const handleNewMessage = (message) => {
                    console.log('New message received:', message);
                    clearTimeout(loadingTimeout);

                    setMessages((prev) => {
                        const exists = prev.some(msg =>
                            (msg.tempId && msg.tempId === message.tempId) ||
                            (msg.message_id && msg.message_id === message.message_id)
                        );

                        if (exists) {
                            return prev.map(msg =>
                                msg.tempId === message.tempId
                                    ? { ...message, sent: true }
                                    : msg
                            );
                        }

                        return [...prev, { ...message, sent: true }];
                    });
                    setLoading(false);
                };

                const handleUnreadMessages = (unreadMessages) => {
                    console.log('Unread messages received:', unreadMessages);
                    clearTimeout(loadingTimeout);

                    if (Array.isArray(unreadMessages)) {
                        setMessages(unreadMessages.map(msg => ({ ...msg, sent: true })));
                    } else {
                        setMessages([]);
                    }
                    setLoading(false);
                };

                const handleError = (error) => {
                    console.error('Socket error:', error);
                    clearTimeout(loadingTimeout);
                    setError(error.message || 'Failed to load messages');
                    setLoading(false);
                };

                chatService.onNewMessage(handleNewMessage);
                chatService.onUnreadMessages(handleUnreadMessages);
                chatService.socket?.on('error', handleError);

                return () => {
                    clearTimeout(loadingTimeout);
                    chatService.offNewMessage(handleNewMessage);
                    chatService.offUnreadMessages(handleUnreadMessages);
                    chatService.socket?.off('error', handleError);
                };
            } catch (err) {
                console.error('Error initializing chat:', err);
                setError(err.message || 'Failed to initialize chat');
                setLoading(false);
            }
        };

        initChat();

        return () => {
            hasJoinedRef.current = false;
        };
    }, [eventId, user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();

        if (!newMessage.trim()) return;

        const tempId = `temp_${Date.now()}_${Math.random()}`;
        const messageContent = newMessage.trim();

        const optimisticMessage = {
            tempId: tempId,
            message_id: tempId,
            content: messageContent,
            sender_id: user.user_id,
            sender_name: user.name || user.username || 'You',
            chat_group_id: parseInt(eventId),
            timestamp: new Date().toISOString(),
            created_at: new Date().toISOString(),
            sent: false,
        };

        setMessages((prev) => [...prev, optimisticMessage]);
        setNewMessage('');

        chatService.sendMessage({
            groupId: parseInt(eventId),
            content: messageContent,
            senderId: user.user_id,
            tempId: tempId,
        });
    };

    const formatTime = (timestamp) => {
        try {
            if (!timestamp) return '';
            const date = new Date(timestamp);
            if (isNaN(date.getTime())) return '';

            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');

            return `${hours}:${minutes}`;
        } catch (error) {
            return '';
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-lg border border-gray-200">
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 rounded-t-lg flex-shrink-0">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <FaArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            {eventName || 'Event Group Chat'}
                        </h2>
                        <p className="text-sm text-gray-500">Group Chat</p>
                    </div>
                </div>
            </div>

            {/* Messages Container */}
            {/* <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50 min-h-0">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-2"></div>
                            <p className="text-sm text-gray-500">Loading messages...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <p className="text-red-600 mb-2">Error loading chat</p>
                            <p className="text-sm text-gray-500">{error}</p>
                            <button 
                                onClick={() => window.location.reload()}
                                className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {messages.map((msg) => {
                            const isOwnMessage = msg.sender_id === user.user_id;
                            const messageTime = msg.timestamp || msg.created_at;
                            
                            return (
                                <div
                                    key={msg.message_id || msg.tempId}
                                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? '' : 'flex flex-col'}`}>
                                        {!isOwnMessage && (
                                            <span className="text-xs text-gray-500 mb-1 ml-1">
                                                {msg.sender_name || 'Unknown User'}
                                            </span>
                                        )}
                                        <div
                                            className={`px-4 py-2 rounded-lg shadow-sm ${
                                                isOwnMessage
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-white text-gray-900 border border-gray-200'
                                            }`}
                                        >
                                            <p className="text-sm break-words">{msg.content}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                {messageTime && formatTime(messageTime) && (
                                                    <span className={`text-xs ${
                                                        isOwnMessage ? 'text-green-100' : 'text-gray-500'
                                                    }`}>
                                                        {formatTime(messageTime)}
                                                    </span>
                                                )}
                                                {isOwnMessage && !msg.sent && (
                                                    <span className="text-xs text-green-100">⏳</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div> */}
            <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50 min-h-0">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-2"></div>
                            <p className="text-sm text-gray-500">Loading messages...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <p className="text-red-600 mb-2">Error loading chat</p>
                            <p className="text-sm text-gray-500">{error}</p>
                            <button
                                onClick={() => window.location.reload()}
                                className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {messages.map((msg, index) => {
                            const isOwnMessage = msg.sender_id === user.user_id;
                            const messageTime = msg.timestamp || msg.created_at;

                            // Show sender name for group chats
                            const prevMsg = index > 0 ? messages[index - 1] : null;
                            const showSenderName = !isOwnMessage && (!prevMsg || prevMsg.sender_id !== msg.sender_id);

                            return (
                                <div
                                    key={msg.message_id || msg.tempId}
                                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? '' : 'flex flex-col'}`}>
                                        {showSenderName && (
                                            <span className="text-xs text-gray-500 mb-1 ml-1 font-medium">
                                                {msg.User.full_name || 'Unknown User'}
                                            </span>
                                        )}
                                        <div
                                            className={`px-4 py-2 rounded-lg shadow-sm ${isOwnMessage
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-white text-gray-900 border border-gray-200'
                                                }`}
                                        >
                                            <p className="text-sm break-words">{msg.content}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                {messageTime && formatTime(messageTime) && (
                                                    <span className={`text-xs ${isOwnMessage ? 'text-green-100' : 'text-gray-500'
                                                        }`}>
                                                        {formatTime(messageTime)}
                                                    </span>
                                                )}
                                                {isOwnMessage && !msg.sent && (
                                                    <span className="text-xs text-green-100">⏳</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Message Input */}
            <div className="bg-white border-t border-gray-200 px-6 py-4 rounded-b-lg flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Write a message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        disabled={loading || error}
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim() || loading || error}
                        className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    >
                        Send
                        <FaPaperPlane size={14} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EventChatView;
