import { FaHome, FaRocket, FaCalendarAlt, FaComments, FaCoffee, FaTachometerAlt, FaPlusCircle, FaChartBar, FaSearch, FaSignInAlt, FaUserPlus, FaList, FaUsers, FaCog, FaCheckCircle, FaTimesCircle, FaTags, FaSignOutAlt, FaClock, FaExclamationTriangle } from 'react-icons/fa';

export const sidebarConfig = {
    user: [
        { id: "search", label: "Search Events", icon: FaSearch, path: '/search' },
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
        { id: 'sponsorships', label: 'Requests Sponsorship', icon: FaRocket },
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
        { id: "sponsorships", label: "Sponsorship Approvals", icon: FaRocket, path: "/admin/sponsorships" },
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
