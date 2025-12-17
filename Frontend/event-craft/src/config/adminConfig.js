export const ADMIN_PAGE_SIZE = 10;

export const ADMIN_PAGES = {
    PENDING_EVENTS: 'pending-events',
    CHANGES_REQUESTED: 'changes-requested',
    APPROVED_EVENTS: 'approved',
    REJECTED_EVENTS: 'rejected',
    USERS_LIST: 'users',
    CONFIGURATIONS: 'configurations',
};

export const ADMIN_MENU_ITEMS = [
    { id: ADMIN_PAGES.PENDING_EVENTS, label: 'Pending Events', path: '/admin/pending-events' },
    { id: ADMIN_PAGES.CHANGES_REQUESTED, label: 'Changes Requested', path: '/admin/changes-requested' },
    { id: ADMIN_PAGES.APPROVED_EVENTS, label: 'Approved', path: '/admin/approved-events' },
    { id: ADMIN_PAGES.REJECTED_EVENTS, label: 'Rejected', path: '/admin/rejected-events' },
    { id: ADMIN_PAGES.USERS_LIST, label: 'Users List', path: '/admin/users' },
    { id: ADMIN_PAGES.CONFIGURATIONS, label: 'Configurations', path: '/admin/configurations' },
];
