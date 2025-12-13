import React from 'react';
import { FaSearch, FaBell, FaUserCircle } from 'react-icons/fa';
const DashboardHeader = ({ user, searchTerm, onSearchChange }) => {
   
    const avatar = (() => {
        if (!user) return null;
        const name = user.full_name || user.email || "";
        const parts = name.trim().split(/\s+/);
        const initials =
        parts.length === 1
            ? parts[0].slice(0, 1).toUpperCase()
            : (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
        return initials;
    })();

    return(
<header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="relative w-96">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
                type="text"
                placeholder="Search..."
                value={searchTerm || ''}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
            />
        </div>
        <div className="flex items-center gap-6">
            {!user ? (
<>
            <button className="relative text-gray-500 hover:text-black transition-colors">
                <FaBell size={20} />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                <FaUserCircle size={32} className="text-gray-300" />
                <span className="text-sm font-medium">{user || 'Guest'}</span>
            </div>
            </>
            ):(
<div className="flex items-center gap-3 px-2 py-2  rounded">
                  <div className="h-10 w-10 rounded-full bg-emerald-500 text-white grid place-items-center font-medium">{avatar}</div>
                  <div>
                    <div className="font-medium">{user.full_name || user.email || "Mr User"}</div>
                    <div className="text-xs text-gray-500">{user.role}</div>
                  </div>
                </div>
            )}
        </div>
    </header>
    )
};
export default DashboardHeader;
