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
      {/* Left: mobile menu */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <FaBars size={18} />
        </button>
      </div>

      {/* Right: notifications + user */}
      <div className="flex items-center gap-2 md:gap-4 ml-auto">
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
