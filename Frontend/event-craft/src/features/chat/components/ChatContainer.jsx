import React, { useState, useEffect } from 'react';
import chatService from '../api/chatService';
import ChatSidebar from './chat_components/ChatSidebar';
import ChatView from './chat_components/ChatView';

const ChatContainer = ({ user, targetChatId = null, targetEventId = null, onBack = null }) => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedChat, setSelectedChat] = useState(null);
    const [isMobile, setIsMobile] = useState(false);

    // Detect mobile screen size
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        if (user) {
            loadInbox();
        }
    }, [user]);

    useEffect(() => {
        if (!user) return;
        chatService.connect();
        chatService.onNewMessage(handleNewMessage);
        return () => {
            chatService.offNewMessage(handleNewMessage);
        };
    }, [user, selectedChat]);

    useEffect(() => {
        if (conversations.length > 0) {
            let targetChat = null;

            if (targetChatId) {
                targetChat = conversations.find(
                    conv => conv.chat_group_id === parseInt(targetChatId)
                );
            } else if (targetEventId) {
                targetChat = conversations.find(
                    conv => conv.event_id === parseInt(targetEventId)
                );
            }

            if (targetChat) {
                // Select if no chat selected OR if selection doesn't match target
                if (!selectedChat || selectedChat.chatGroupId !== targetChat.chat_group_id) {
                    handleSelectChat(targetChat);
                }
            }
        }
    }, [targetChatId, targetEventId, conversations, selectedChat]);

    const loadInbox = async () => {
        try {
            setLoading(true);
            setError(null);
            const inbox = await chatService.getUserInbox(user.user_id);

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

    const handleSelectChat = (conversation) => {
        const isPrivate = conversation.type === 'Private';
        const isEvent = conversation.type === 'Event';

        setConversations(prev =>
            prev.map(conv =>
                conv.chat_group_id === conversation.chat_group_id
                    ? { ...conv, unread_count: 0 }
                    : conv
            )
        );

        setSelectedChat({
            chatGroupId: conversation.chat_group_id,
            chatType: isPrivate ? 'private' : 'group',
            recipientName: conversation.title || (isPrivate ? 'Private Chat' : 'Group Chat'),
            eventName: isEvent ? conversation.title : null,
        });
    };

    const handleBackToSidebar = () => {
        chatService.disconnect();
        if (onBack) {
            onBack();
        } else {
            setSelectedChat(null);
        }
    };

    const handleNewMessage = (message) => {
        setConversations(prev =>
            prev.map(conv => {
                if (conv.chat_group_id === message.chat_group_id) {
                    const shouldIncrement = selectedChat?.chatGroupId !== message.chat_group_id;

                    return {
                        ...conv,
                        last_message: message.content,
                        last_message_time: message.timestamp,
                        unread_count: shouldIncrement
                            ? (conv.unread_count || 0) + 1
                            : 0,
                    };
                }
                return conv;
            })
        );
    };

    return (
        <div className="h-[calc(100vh-170px)] min-h-[500px] max-w-full bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="flex h-full">
                <div className={`${isMobile && selectedChat ? 'hidden' : 'w-full md:w-80 lg:w-96'
                    } flex-shrink-0 border-r border-gray-200`}>
                    <ChatSidebar
                        user={user}
                        activeChat={selectedChat}
                        onSelectChat={handleSelectChat}
                        conversations={conversations}
                        loading={loading}
                        error={error}
                        onRetry={loadInbox}
                    />
                </div>

                <div className={`${isMobile && !selectedChat ? 'hidden' : 'flex-1'
                    } ${!selectedChat ? 'hidden md:flex' : 'flex'}`}>
                    {selectedChat ? (
                        <ChatView
                            key={selectedChat.chatGroupId}
                            user={user}
                            chatData={selectedChat}
                            onBack={isMobile ? handleBackToSidebar : (onBack || null)}
                            onSwitchChat={!isMobile ? handleBackToSidebar : null}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full bg-gray-50 w-full">
                            <div className="text-center px-4">
                                <div className="text-gray-300 mb-4">
                                    <svg className="w-24 h-24 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z"></path>
                                        <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z"></path>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                    Select a conversation
                                </h3>
                                <p className="text-gray-500 text-sm">
                                    Choose a chat from the sidebar to start messaging
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

};

export default ChatContainer;
