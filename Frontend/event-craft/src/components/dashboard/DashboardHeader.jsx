import React from 'react';
import { FaSearch, FaBell, FaUserCircle, FaBars } from 'react-icons/fa';

const DashboardHeader = ({ user, searchTerm, onSearchChange, onToggleSidebar  }) => {
  const avatar = (() => {
    if (!user) return null;
    const name = user.full_name || user.email || '';
    const parts = name.trim().split(/\s+/);
    const initials =
      parts.length === 1
        ? parts[0].slice(0, 1).toUpperCase()
        : (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
    return initials;
  })();

  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-3 flex items-center justify-between sticky top-0 z-10">
      {/* Left: mobile menu + search */}
      <div className="flex items-center gap-3 flex-1">
        {/* Mobile sidebar toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
        >
          <FaBars size={16} />
        </button>

        {/* Search: full width on mobile, fixed width on md+ */}
        <div className="relative w-full md:w-96">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm || ''}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
          />
        </div>
      </div>

      {/* Right: notifications + user */}
      <div className="flex items-center gap-4 ml-4">
        <button className="relative hidden sm:inline-flex cursor-pointer text-gray-500 hover:text-black transition-colors">
          <FaBell size={18} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {!user ? (
          <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg transition-colors">
            <FaUserCircle size={28} className="text-gray-300" />
            <span className="hidden sm:inline text-sm font-medium">Guest</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-2 py-1 rounded">
            <div className="h-9 w-9 rounded-full bg-emerald-500 text-white grid place-items-center font-medium text-sm">
              {avatar}
            </div>
            <div className="hidden sm:block">
              <div className="font-medium text-sm">
                {user.full_name || user.email || 'User'}
              </div>
              <div className="text-xs text-gray-500">{user.role}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default DashboardHeader;
