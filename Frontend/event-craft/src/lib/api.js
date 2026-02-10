import axios from "axios";
const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  "https://gdsd-project-group-3.onrender.com/";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 60000,
});

const token = localStorage.getItem("accessToken");
if (token) {
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem("accessToken", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    localStorage.removeItem("accessToken");
    delete api.defaults.headers.common["Authorization"];
  }
}

export async function registerUser(payload) {
  const res = await api.post("/auth/signin", payload);
  return res;
}

import { resolveImageUrl } from "../utils/imageUtils";

const mapEvent = (e) => ({
  ...e,
  eventId: e.event_id,
  eventName: e.title,
  eventDescription: e.description,
  eventDate: e.event_date,
  eventTime: e.event_start_time,
  category: e.Category?.name || "Uncategorized",
  locationDetails: e.location_details || null,
  eventThumbnail: resolveImageUrl(e.event_banner) || "/placeholder-event.jpg",
});

export async function fetchPendingEvents(params = {}) {
  // Ensure we have the latest token
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const queryParams = new URLSearchParams({
    status: "Pending",
    hasDisapprovalReason: "false",
  });
  if (params.page) queryParams.append("page", params.page);
  if (params.pageSize) queryParams.append("pageSize", params.pageSize);

  console.log("Making API call to: /events/admin?", queryParams.toString());
  console.log("With token:", currentToken ? "Present" : "Missing");

  try {
    const res = await api.get(`/events/admin?${queryParams.toString()}`);
    console.log("Pending Events API Response:", res);
    console.log("Pending Events Data:", res.data);
    const raw = Array.isArray(res.data?.data) ? res.data.data : res.data;
    const events = (raw || []).map(mapEvent);

    // Return both events and total count for pagination
    return {
      events,
      total: res.data?.meta?.total || res.data?.total || events.length,
      page: res.data?.meta?.page || res.data?.page || params.page || 1,
      pageSize:
        res.data?.meta?.pageSize ||
        res.data?.pageSize ||
        params.pageSize ||
        events.length,
    };
  } catch (error) {
    console.error(
      "Pending Events API Error:",
      error.response?.status,
      error.response?.data
    );
    throw error;
  }
}

export async function fetchEventById(eventId) {
  const res = await api.get(`/events/${eventId}`);
  console.log("Pending Events API Response:", res);
  console.log("Pending Events Data:", res.data);
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

export async function approveEvent(eventId) {
  const res = await api.patch(
    `/events/admin/${encodeURIComponent(eventId)}/approve`
  );
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

export async function rejectEvent(eventId, payload = { reason: "" }) {
  const res = await api.patch(
    `/events/admin/${encodeURIComponent(eventId)}/disapprove`,
    payload
  );
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

// Request changes with message { message: string }
export async function requestChanges(eventId, payload = { reason: "" }) {
  const res = await api.patch(
    `/events/admin/${encodeURIComponent(eventId)}/request-changes`,
    payload
  );
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

export async function fetchEventsByStatus(status, params = {}) {
  // Ensure we have the latest token
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const queryParams = new URLSearchParams({
    status: encodeURIComponent(status),
  });
  if (params.page) queryParams.append("page", params.page);
  if (params.pageSize) queryParams.append("pageSize", params.pageSize);

  console.log("Making API call to:", `/events/admin?${queryParams.toString()}`);
  console.log("With token:", currentToken ? "Present" : "Missing");

  try {
    const res = await api.get(`/events/admin?${queryParams.toString()}`);
    console.log("API Response:", res);
    console.log("API Data:", res.data);
    const raw = res.data.data || res.data;
    const events = Array.isArray(raw) ? raw : [];

    // Return both events and total count for pagination
    return {
      events,
      total: res.data?.meta?.total || res.data?.total || events.length,
      page: res.data?.meta?.page || res.data?.page || params.page || 1,
      pageSize:
        res.data?.meta?.pageSize ||
        res.data?.pageSize ||
        params.pageSize ||
        events.length,
    };
  } catch (error) {
    console.error("API Error:", error.response?.status, error.response?.data);
    throw error;
  }
}

// Fetch events that need admin review (Pending with null disapproval_reason)
export async function fetchEventsForReview() {
  const res = await api.get("/events/admin?status=Pending");
  // Filter for events that need review (null disapproval_reason)
  const events = Array.isArray(res.data.data)
    ? res.data.data
    : Array.isArray(res.data)
      ? res.data
      : [];
  const e = events.filter((event) => event.disapproval_reason === null);
  return mapEvent(e);
}

// Fetch events that admin requested changes for (Pending with non-null disapproval_reason)
export async function fetchEventsWithRequestedChanges(params = {}) {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const queryParams = new URLSearchParams({
    status: "Pending",
    hasDisapprovalReason: "true",
  });
  if (params.page) queryParams.append("page", params.page);
  if (params.pageSize) queryParams.append("pageSize", params.pageSize);

  const res = await api.get(`/events/admin?${queryParams.toString()}`);
  const raw = Array.isArray(res.data.data)
    ? res.data.data
    : Array.isArray(res.data)
      ? res.data
      : [];
  const events = raw.map(mapEvent);

  // Return both events and total count for pagination
  return {
    events,
    total: res.data?.meta?.total || res.data?.total || events.length,
    page: res.data?.meta?.page || res.data?.page || params.page || 1,
    pageSize:
      res.data?.meta?.pageSize ||
      res.data?.pageSize ||
      params.pageSize ||
      events.length,
  };
}

export async function fetchAllEvents() {
  const res = await api.get("/events");
  return res.data;
}

// admin flow
export async function fetchUsers(params = {}) {
  // Ensure we have the latest token
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append("page", params.page);
  if (params.limit) queryParams.append("limit", params.limit);
  if (params.search) queryParams.append("search", params.search);
  if (params.status) queryParams.append("status", params.status);
  if (params.role) queryParams.append("role", params.role);

  console.log("Fetching users with params:", params);

  try {
    const res = await api.get(`/users/admin?${queryParams.toString()}`);
    console.log("Users API Response:", res);
    return res.data;
  } catch (error) {
    console.error(
      "Users API Error:",
      error.response?.status,
      error.response?.data
    );
    throw error;
  }
}

export async function toggleUserStatus(userId, isActive) {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  console.log("Toggling user status:", userId, isActive);

  try {
    const res = await api.patch(
      `/users/admin/${encodeURIComponent(userId)}/status`,
      {
        verified_status: isActive,
      }
    );
    console.log("Toggle status response:", res);
    return res.data;
  } catch (error) {
    console.error(
      "Toggle status error:",
      error.response?.status,
      error.response?.data
    );
    throw error;
  }
}

// for admin
export async function fetchUserProfile(userId) {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  console.log("Fetching user profile:", userId);

  try {
    const res = await api.get(
      `/users/admin/${encodeURIComponent(userId)}/profile`
    );
    console.log("User profile response:", res);
    return res.data;
  } catch (error) {
    console.error(
      "User profile error:",
      error.response?.status,
      error.response?.data
    );
    throw error;
  }
}

// for current logged-in user
export async function fetchMyProfile() {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  console.log("Fetching my profile");

  try {
    const res = await api.get("/users/profile");
    console.log("My profile response:", res);
    return res.data.data || res.data;
  } catch (error) {
    console.error(
      "My profile error:",
      error.response?.status,
      error.response?.data
    );
    throw error;
  }
}

// Test function to debug API connectivity
export async function testAdminAPI() {
  const currentToken = localStorage.getItem("accessToken");
  console.log("Testing Admin API...");
  console.log("API Base URL:", API_BASE);
  console.log("Token present:", !!currentToken);

  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  try {
    // Test basic events endpoint first
    console.log("Testing /events endpoint...");
    const publicEvents = await api.get("/events");
    console.log("Public events response:", publicEvents.data);

    // Test admin endpoint
    console.log("Testing /events/admin endpoint...");
    const adminEvents = await api.get("/events/admin");
    console.log("Admin events response:", adminEvents.data);

    return {
      success: true,
      publicEvents: publicEvents.data.data || publicEvents.data,
      adminEvents: adminEvents.data?.data || adminEvents.data,
    };
  } catch (error) {
    console.error(
      "API Test failed:",
      error.response?.status,
      error.response?.data
    );
    return { success: false, error: error.response?.data || error.message };
  }
}

export async function fetchCategories(params = {}) {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append("page", params.page);
  if (params.pageSize) queryParams.append("pageSize", params.pageSize);

  const url = queryParams.toString()
    ? `/categories?${queryParams.toString()}`
    : "/categories";
  const res = await api.get(url);

  const categories = res.data.data || res.data;

  // Return both categories and total count for pagination
  return {
    categories: Array.isArray(categories) ? categories : [],
    total:
      res.data?.meta?.total ||
      res.data?.total ||
      (Array.isArray(categories) ? categories.length : 0),
    page: res.data?.meta?.page || res.data?.page || params.page || 1,
    pageSize:
      res.data?.meta?.pageSize ||
      res.data?.pageSize ||
      params.pageSize ||
      (Array.isArray(categories) ? categories.length : 0),
  };
}

export async function createCategory(payload) {
  const res = await api.post("/categories", payload);
  return res.data.data || res.data;
}

export async function updateCategory(id, payload) {
  const res = await api.patch(`/categories/${encodeURIComponent(id)}`, payload);
  return res.data.data || res.data;
}

export async function deleteCategory(id) {
  const res = await api.delete(`/categories/${encodeURIComponent(id)}`);
  return res.data.data || res.data;
}

// Reviews API

export const getEventReviews = async (eventId) => {
  const res = await api.get(`/reviews/event/${eventId}`);
  return res.data;
};

export const addReview = async (payload) => {
  const res = await api.post("/reviews", payload);
  return res.data;
};

export async function searchAndFilterEvents(params = {}) {
  const queryParams = new URLSearchParams();

  // Text search
  if (params.q) queryParams.append("q", params.q);

  // Filters
  if (params.category) queryParams.append("category", params.category);
  if (params.dateStart) queryParams.append("dateStart", params.dateStart);
  if (params.dateEnd) queryParams.append("dateEnd", params.dateEnd);
  if (params.location) queryParams.append("location", params.location);
  if (params.eventType && params.eventType !== "All")
    queryParams.append("eventType", params.eventType);

  // New filters
  if (params.priceMin !== undefined)
    queryParams.append("priceMin", params.priceMin);
  if (params.priceMax !== undefined)
    queryParams.append("priceMax", params.priceMax);
  if (params.isFree) queryParams.append("isFree", "true");
  if (params.hasAvailableSpots) queryParams.append("hasAvailableSpots", "true");
  if (params.hasSpecialArrangements)
    queryParams.append("hasSpecialArrangements", "true");

  // Pagination
  if (params.limit) queryParams.append("limit", params.limit);
  if (params.offset) queryParams.append("offset", params.offset);

  const res = await api.get(
    `/events/search-and-filter?${queryParams.toString()}`
  );
  const events = res.data.events?.map(mapEvent) || [];

  return {
    events,
    total: res.data.total || 0,
    hasMore: res.data.hasMore || false,
  };
}

// Notification API functions
export async function getNotifications(unreadOnly = false) {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const queryParams = unreadOnly ? "?unread=true" : "";
  const res = await api.get(`/notifications${queryParams}`);
  return res.data;
}

export async function getUnreadNotificationCount() {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const res = await api.get("/notifications/count");
  return res.data.count;
}

export async function markNotificationAsRead(notificationId) {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const res = await api.put(`/notifications/${notificationId}/read`);
  return res.data;
}

export async function markAllNotificationsAsRead() {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const res = await api.put("/notifications/read-all");
  return res.data;
}

export default api;
