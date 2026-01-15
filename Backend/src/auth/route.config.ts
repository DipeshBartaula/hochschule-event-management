import { User_role } from '@prisma/client';

/**
 * Route Configuration Interface
 * Examples:
 * - Public route: { path: '/events', method: 'get', public: true }
 * - EventOwner only: { path: '/events/owner', method: 'get', roles: [User_role.EventOwner] }
 * - Any authenticated user: { path: '/users', method: 'get' }
 */
export interface RouteConfig {
  path: string;
  method: 'get' | 'post' | 'patch' | 'delete' | 'put';
  roles?: User_role[]; // If undefined, requires authentication but any role
  public?: boolean; // If true, no authentication required
}

export const ROUTE_CONFIG: RouteConfig[] = [
  // Public routes
  { path: '/', method: 'get', public: true },
  { path: '/health', method: 'get', public: true },
  { path: '/events', method: 'get', public: true },
  { path: '/events/search', method: 'get', public: true },
  { path: '/events/:eventId', method: 'get', public: true },
  { path: '/events/details/:eventId', method: 'get', public: true },
  { path: '/events/:eventId/activities', method: 'get', public: true },
  { path: '/events/generate-banner', method: 'post', public: true },
  { path: '/auth/login', method: 'post', public: true },
  { path: '/auth/signin', method: 'post', public: true },
  { path: '/home/banner-events', method: 'get', public: true },
  { path: '/home/categories', method: 'get', public: true },
  { path: '/home/upcoming-events', method: 'get', public: true },
  { path: '/filter/options', method: 'get', public: true },
  { path: '/filter/events', method: 'get', public: true },
  { path: '/events/:eventId/participants', method: 'get', public: true },
  { path: '/user/:userId/events', method: 'get', public: true },
  { path: '/events/:eventId/participants', method: 'post', public: true },
  { path: '/categories', method: 'get', public: true },
  { path: '/reviews/event/:eventId', method: 'get', public: true },
  {
    path: '/coffee-buddies/cron/run-recommendations',
    method: 'post',
    public: true,
  },

  // User Dashboard routes (Authenticated)
  { path: '/users/my-events', method: 'get' },
  { path: '/users/chats', method: 'get' },
  { path: '/users/chats/:eventId/messages', method: 'get' },
  { path: '/users/profile', method: 'get' },
  { path: '/events/join', method: 'post' }, // Requires authentication (any authenticated user)

  // Event Owner routes
  { path: '/events/owner', method: 'get', roles: [User_role.EventOwner] },
  { path: '/events/owner', method: 'post', roles: [User_role.EventOwner] },
  {
    path: '/events/owner/:eventId',
    method: 'patch',
    roles: [User_role.EventOwner],
  },
  {
    path: '/events/owner/:eventId',
    method: 'delete',
    roles: [User_role.EventOwner],
  },
  {
    path: '/events/owner/:eventId/resubmit',
    method: 'patch',
    roles: [User_role.EventOwner],
  },

  // Organizer Dashboard Routes
  { path: '/organizer/overview', method: 'get', roles: [User_role.EventOwner] },
  { path: '/organizer/events', method: 'get', roles: [User_role.EventOwner] },

  // Admin routes
  {
    path: '/events/admin/pending',
    method: 'get',
    roles: [User_role.Admin],
  },
  {
    path: '/events/admin/:eventId/approve',
    method: 'patch',
    roles: [User_role.Admin],
  },
  {
    path: '/events/admin/:eventId/disapprove',
    method: 'patch',
    roles: [User_role.Admin],
  },
  { path: '/auth/admin', method: 'get', roles: [User_role.Admin] },

  // Authenticated routes (any role)
  { path: '/auth/me', method: 'get' },
  { path: '/users', method: 'get' },
  { path: '/reviews', method: 'post' },

  // Role-specific auth test routes
  { path: '/auth/event-owner', method: 'get', roles: [User_role.EventOwner] },
  { path: '/auth/participant', method: 'get', roles: [User_role.Participant] },
];

/**
 * Helper function to find route config by matching path pattern and method
 * Supports Express-style route parameters (e.g., :eventId)
 */
export function findRouteConfig(
  path: string,
  method: string,
): RouteConfig | undefined {
  const normalizedMethod = method.toLowerCase() as RouteConfig['method'];

  // Try exact match first
  const exactMatch = ROUTE_CONFIG.find(
    (config) => config.path === path && config.method === normalizedMethod,
  );
  if (exactMatch) {
    return exactMatch;
  }

  // Try pattern matching for routes with parameters
  return ROUTE_CONFIG.find((config) => {
    if (config.method !== normalizedMethod) {
      return false;
    }

    // Convert Express route pattern to regex
    // Replace :param with named capture group
    const pattern = config.path
      .replace(/:[^/]+/g, '([^/]+)') // Replace :param with ([^/]+)
      .replace(/\//g, '\\/'); // Escape slashes

    const regex = new RegExp(`^${pattern}$`);
    return regex.test(path);
  });
}
