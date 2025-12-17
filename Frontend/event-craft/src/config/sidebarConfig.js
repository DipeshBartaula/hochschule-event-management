import { FaHome, FaCalendarAlt, FaComments, FaCoffee, FaTachometerAlt, FaPlusCircle, FaChartBar, FaSearch, FaSignInAlt, FaUserPlus, FaList, FaUsers, FaCog, FaCheckCircle, FaTimesCircle, FaTags, FaSignOutAlt, FaClock, FaExclamationTriangle } from 'react-icons/fa';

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
        { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
        { id: "messages", label: "Messages", icon: FaComments, path: "/admin/messages" },
        { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
        { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
        { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
        { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
        { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
        { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
    ],
};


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
