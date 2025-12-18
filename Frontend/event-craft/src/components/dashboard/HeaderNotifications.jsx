import React, { useState } from 'react';
import { FaBell } from 'react-icons/fa';

const HeaderNotifications = () => {
    // NOTE: This mock logic is extracted from DashboardHeader. 
    // In a real app, you might want to lift this state up or use a context.
    // For now, I'm keeping the logic local or accepting props if needed.
    // However, DashboardHeader passed props down. Navbar doesn't have them yet.
    // To standardize, I will stick to the props interface or context later.
    // For this specific Refactor, I will assume it receives props to keep it pure if possible,
    // OR I will just use the same static/mock logic as DashboardHeader had if it wasn't real.
    // Looking at DashboardHeader, it accepted: notificationCount, showNotifications, onToggleNotifications, onNotificationClick.
    // I should probably make this component control itself OR accept props.
    // Since Navbar is not a dashboard, it might not have the sidebar/notification logic wired up.
    // For simplicty and immediate consistency, I will make it self-contained for the UI part 
    // but allow props for control if passed, otherwise default to "no notifications" or internal state.

    // Actually, looking at the previous DashboardHeader, it was receiving props.
    // To make Navbar work without rewiring the whole app for notifications context, 
    // I will use local state for the UI demo purposes in Navbar if props aren't provided.

    const [isOpen, setIsOpen] = useState(false);
    const notifications = [
        // Using the same mock data logic as seen in DashboardHeader just in case
        // { id: 1, title: 'New Coffee Buddy Match!', text: 'We found someone who shares your interests.' } 
    ];
    // Note: DashboardHeader implementation had hardcoded rendering logic for count > 0 but didn't actually have data source visible in the snippet 
    // except the count. I will assume an empty state or simple state.

    // Let's implement a prop-controlled version that falls back to safe defaults.
    return (
        <HeaderNotificationsContent />
    );
};

const HeaderNotificationsContent = ({
    count = 0,
    isOpen,
    onToggle,
    onItemClick
}) => {
    // If not controlled, we can use local state for the dropdown toggle
    const [localOpen, setLocalOpen] = useState(false);
    const menuRef = React.useRef(null);
    const show = isOpen !== undefined ? isOpen : localOpen;
    const toggle = onToggle || (() => setLocalOpen(!localOpen));

    // Click outside handler
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                if (onToggle) {
                    onToggle();
                } else {
                    setLocalOpen(false);
                }
            }
        };

        if (show) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [show, onToggle]);

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={toggle}
                className="relative inline-flex cursor-pointer text-gray-500 hover:text-black transition-colors p-1"
                title="Notifications"
            >
                <FaBell size={20} />
                {count > 0 && (
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
                )}
            </button>

            {show && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-[70] animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                    <div className="px-4 py-3 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-sm text-gray-900">Notifications</h3>
                        {count > 0 && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">{count} New</span>}
                    </div>
                    {count > 0 ? (
                        <div
                            onClick={onItemClick}
                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-start gap-3 transition-colors"
                        >
                            <div className="w-2 h-2 mt-2 rounded-full bg-emerald-500 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-gray-900">New Coffee Buddy Match!</p>
                                <p className="text-xs text-gray-500 mt-0.5">We found someone who shares your interests.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="px-4 py-8 text-center text-gray-400 text-sm flex flex-col items-center gap-2">
                            <FaBell className="text-gray-200 text-2xl" />
                            <p>No new notifications</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HeaderNotificationsContent;
