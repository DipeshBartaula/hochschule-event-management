import React, { useEffect, useState, useRef } from 'react';
import { FaPaperPlane, FaArrowLeft } from 'react-icons/fa';
import chatService from '../api/chatService';

const ChatView = ({ user, chatData, onBack }) => {
    const { chatGroupId, recipientName, eventName } = chatData;
    
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!user || !chatGroupId) return;

        chatService.connect();

        chatService.joinGroup({
            userId: user.user_id,
            groupId: parseInt(chatGroupId),
        });
        
        // handle incoming messages
        const handleNewMessage = (message) => {
            console.log('New message received from socket:', message);
            
            // Check if message already exists (to avoid duplicates from optimistic update)
            setMessages((prev) => {
                const exists = prev.some(msg => 
                    (msg.tempId && msg.tempId === message.tempId) || 
                    (msg.message_id && msg.message_id === message.message_id)
                );
                
                if (exists) {
                    // Update the temporary message with real data
                    return prev.map(msg => 
                        msg.tempId === message.tempId 
                            ? { ...message, sent: true } 
                            : msg
                    );
                }
                
                return [...prev, { ...message, sent: true }];
            });
        };

        // handle unread messages
        const handleUnreadMessages = (unreadMessages) => {
            console.log('Unread messages received:', unreadMessages);
            setMessages(unreadMessages.map(msg => ({ ...msg, sent: true })));
            setLoading(false);
        };

        chatService.onNewMessage(handleNewMessage);
        chatService.onUnreadMessages(handleUnreadMessages);

        return () => {
            chatService.offNewMessage(handleNewMessage);
            chatService.offUnreadMessages(handleUnreadMessages);
        };
    }, [chatGroupId, user]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        
        if (!newMessage.trim()) return;

        const tempId = `temp_${Date.now()}_${Math.random()}`;
        const messageContent = newMessage.trim();

        // Optimistic update - Add message immediately to UI
        const optimisticMessage = {
            tempId: tempId,
            message_id: tempId, // Temporary ID
            content: messageContent,
            sender_id: user.user_id,
            chat_group_id: parseInt(chatGroupId),
            timestamp: new Date().toISOString(),
            created_at: new Date().toISOString(),
            sent: false, // Mark as not confirmed yet
        };

        // Add to messages immediately
        setMessages((prev) => [...prev, optimisticMessage]);
        
        // Clear input
        setNewMessage('');

        chatService.sendMessage({
            groupId: parseInt(chatGroupId),
            content: messageContent,
            senderId: user.user_id,
        });

        setNewMessage('');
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
            console.error('Error formatting time:', error, timestamp);
            return '';
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <FaArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            {recipientName || 'Chat'}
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
    );
};

export default ChatView;
