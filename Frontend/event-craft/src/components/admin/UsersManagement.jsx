import React, { useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
const UsersManagement = ({ users, onToggleStatus }) => {
    const [usersTab, setUsersTab] = useState('all');
    const getFilteredUsers = () => {
        switch (usersTab) {
            case 'organizers': return users.filter(u => u.role === 'Organizer');
            case 'blocked': return users.filter(u => u.status === 'Blocked');
            default: return users;
        }
    };
    const filteredUsers = getFilteredUsers();
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-6 text-gray-800">Users List</h2>
            <div className="flex gap-8 border-b border-gray-200 mb-6">
                {['all', 'organizers', 'blocked'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setUsersTab(tab)}
                        className={`pb-3 text-sm font-bold capitalize transition-colors ${usersTab === tab
                            ? 'border-b-2 border-black text-black'
                            : 'text-gray-500 hover:text-black'
                            }`}
                    >
                        {tab === 'all' ? 'All Users' : tab === 'blocked' ? 'Blocked Users' : 'Organizers'}
                    </button>
                ))}
            </div>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex text-xs font-bold text-gray-500 uppercase">
                    <span className="w-12"></span>
                    <span className="flex-1 px-4">User Name / Role</span>
                    <span className="w-32 text-right">Action</span>
                </div>
                <div className="divide-y divide-gray-100">
                    {filteredUsers.length > 0 ? filteredUsers.map(user => (
                        <div key={user.id} className="flex items-center p-4 hover:bg-gray-50 transition-colors">
                            <div className="w-12 flex-shrink-0">
                                <FaUserCircle className="text-4xl text-gray-800" />
                            </div>
                            <div className="flex-1 px-4">
                                <h3 className="font-bold text-gray-900 text-sm">{user.name}</h3>
                                <p className="text-xs text-gray-500">User Role: ({user.role})</p>
                            </div>
                            <div className="w-32 text-right">
                                <button
                                    onClick={() => onToggleStatus(user.id)}
                                    className={`text-sm font-medium underline ${user.status === 'Active' ? 'text-gray-900 hover:text-red-600' : 'text-green-600 hover:text-green-800'
                                        }`}
                                >
                                    {user.status === 'Active' ? 'Block User' : 'Unblock User'}
                                </button>
                            </div>
                        </div>
                    )) : (
                        <div className="p-4 text-center text-gray-500">No users found.</div>
                    )}
                </div>
            </div>
        </div>
    );
};
export default UsersManagement;
