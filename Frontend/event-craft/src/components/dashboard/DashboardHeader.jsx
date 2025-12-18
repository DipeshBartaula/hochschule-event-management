import React from 'react';
import { FaSearch, FaBars } from 'react-icons/fa';
import HeaderUserMenu from './HeaderUserMenu';
import HeaderNotifications from './HeaderNotifications';

const DashboardHeader = ({
  user,
  searchTerm,
  onSearchChange,
  onToggleSidebar,
  notificationCount,
  showNotifications,
  onToggleNotifications,
  onNotificationClick
}) => {
  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
      {/* Left: mobile menu + search */}
      <div className="flex items-center gap-3 flex-1">
        {/* Mobile sidebar toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <FaBars size={18} />
        </button>

        {/* Search: full width on mobile, fixed width on md+ */}
        <div className="relative w-full md:w-96">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm || ''}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
          />
        </div>
      </div>

      {/* Right: notifications + user */}
      <div className="flex items-center gap-2 md:gap-4 ml-4">
        <HeaderNotifications
          count={notificationCount}
          isOpen={showNotifications}
          onToggle={onToggleNotifications}
          onItemClick={onNotificationClick}
        />

        <div className="h-8 w-px bg-gray-200 hidden md:block"></div>

        <HeaderUserMenu user={user} />
      </div>
    </header>
  );
};
export default DashboardHeader;
