import { FaHome, FaCalendarAlt, FaComments, FaCoffee, FaPlusCircle, FaChartBar, FaSearch, FaSignInAlt, FaUserPlus, FaList, FaUsers, FaCog } from 'react-icons/fa';

export const sidebarConfig = {
    guest: [
        { id: "home", label: "Home", icon: FaHome, path: '/' },
        { id: "categories", label: "Event Categories", icon: FaList },
        { id: "search", label: "Search Events", icon: FaSearch },
        { id: "login", label: "Login", icon: FaSignInAlt, path: '/login' },
        { id: "signup", label: "Sign Up", icon: FaUserPlus, path: '/signup' },
    ],
    
    user: [
        { id: "home", label: "Home", icon: FaHome, path: '/' },
        { id: "my-events", label: "My Events", icon: FaCalendarAlt },
        { id: "inbox", label: "Messages", icon: FaComments },
        { id: "coffee", label: "Coffee Buddies", icon: FaCoffee },
    ],
    
    organizer: [
        { id: 'dashboard', label: 'Dashboard', icon: FaHome },
        { id: 'my-events', label: 'My Events', icon: FaCalendarAlt },
        { id: 'create-event', label: 'Create Event', icon: FaPlusCircle },
        { id: 'verify-tickets', label: 'Verify Tickets', icon: FaSearch },
        { id: 'analytics', label: 'Analytics / Insights', icon: FaChartBar },
        { id: 'inbox', label: 'Chats / Messages', icon: FaComments },
    ],
    
    admin: [
        { id: 'dashboard', label: 'Dashboard', icon: FaHome },
        { id: 'all-events', label: 'All Events', icon: FaCalendarAlt },
        { id: 'all-users', label: 'All Users', icon: FaUsers },
        { id: 'inbox', label: 'Messages', icon: FaComments },
        { id: 'settings', label: 'Settings', icon: FaCog },
        { id: 'analytics', label: 'System Analytics', icon: FaChartBar },
    ],
};

// Helper function to get sidebar items based on user role
export const getSidebarItems = (user) => {
    if (!user) {
        return sidebarConfig.guest;
    }
    
    const role = user.role;
    
    switch (role) {
        case 'Admin':
            return sidebarConfig.admin;
        case 'EventOwner':
            return sidebarConfig.organizer;
        case 'Participant':
            return sidebarConfig.user;
        default:
            return sidebarConfig.guest;
    }
};
