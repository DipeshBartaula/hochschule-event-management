import React, { useEffect, useState } from 'react';
import { FaComments, FaUser, FaUsers, FaSearch } from 'react-icons/fa';
import Spinner from '../../../../components/dashboard/Spinner';

const ChatSidebar = ({ user, activeChat, onSelectChat, conversations, loading, error, onRetry }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredConversations = conversations.filter((conv) => {
        const searchLower = searchQuery.toLowerCase();
        const title = conv.title || '';
        const lastMessage = typeof conv.last_message === 'string' 
            ? conv.last_message 
            : conv.last_message?.content || '';
        
        return (
            title.toLowerCase().includes(searchLower) ||
            lastMessage.toLowerCase().includes(searchLower)
        );
    });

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
            if (diffMins < 60) return `${diffMins}m`;
            if (diffHours < 24) return `${diffHours}h`;
            if (diffDays < 7) return `${diffDays}d`;
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        } catch (error) {
            return '';
        }
    };

    const truncateMessage = (message, maxLength = 40) => {
        if (!message || message === 'No messages yet') return message;
        return message.length > maxLength 
            ? message.substring(0, maxLength) + '...' 
            : message;
    };

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-200">
            <div className="px-4 py-5 border-b border-gray-200 flex-shrink-0">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Messages</h2>
                <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search conversations..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Spinner size='lg' state={"your inbox"}/>
                    </div>
                ) : error ? (
                    <div className="p-4">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                            <p className="text-red-600 text-sm mb-2">Error loading conversations</p>
                            <button
                                onClick={onRetry}
                                className="mt-2 px-4 py-2 cursor-pointer bg-red-600 text-white rounded text-sm hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                ) : filteredConversations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                        <FaComments className="text-gray-300 mb-3" size={48} />
                        <p className="text-gray-500 text-sm">
                            {searchQuery ? 'No conversations found' : 'No conversations yet'}
                        </p>
                        {!searchQuery && (
                            <p className="text-xs text-gray-400 mt-2">
                                Start chatting from event pages
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {filteredConversations.map((conv) => {
                            const isActive = activeChat?.chatGroupId === conv.chat_group_id;
                            const isPrivate = conv.type === 'Private';
                            const isEvent = conv.type === 'Event';
                            const hasUnread = conv.unread_count > 0;

                            const displayName = conv.title || (isPrivate ? 'Private Chat' : 'Group Chat');
                            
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
                                    onClick={() => onSelectChat(conv)}
                                    className={`px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                                        isActive ? 'bg-emerald-50 border-l-4 border-emerald-600' : ''
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0">
                                            {isEvent ? (
                                                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                                                    <FaUsers className="text-emerald-600" size={20} />
                                                </div>
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                                                    <FaUser className="text-blue-600" size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <h3 className={`text-sm font-semibold truncate ${
                                                    hasUnread ? 'text-gray-900' : 'text-gray-700'
                                                }`}>
                                                    {displayName}
                                                </h3>
                                                <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                                                    {formatTime(lastMessageTime)}
                                                </span>
                                            </div>
                                            
                                            <p className="text-xs text-gray-500 mb-1">
                                                {isEvent ? 'Group Chat' : 'Private Chat'}
                                            </p>
                                            
                                            <div className="flex items-center justify-between">
                                                <p className={`text-xs truncate flex-1 ${
                                                    lastMessage === 'No messages yet'
                                                        ? 'text-gray-400 italic'
                                                        : hasUnread 
                                                        ? 'text-gray-900 font-medium' 
                                                        : 'text-gray-600'
                                                }`}>
                                                    {truncateMessage(lastMessage)}
                                                </p>
                                                
                                                {hasUnread && (
                                                    <span className="ml-2 bg-emerald-600 text-white text-xs font-bold rounded-full px-2 py-0.5 flex-shrink-0">
                                                        {conv.unread_count > 99 ? '99+' : conv.unread_count}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatSidebar;
