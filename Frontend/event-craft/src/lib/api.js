import axios from "axios";

// Normalize base URL so concatenating paths never produces "http://host:portpath"
const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://gdsd-project-group-3.onrender.com/';
const API_BASE = String(RAW_API_BASE).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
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

const joinUrl = (base, path) => `${String(base).replace(/\/+$/, "")}/${String(path || "").replace(/^\/+/, "")}`;

const mapEvent = (e) => ({
  ...e,
  eventThumbnail: e.event_banner
    ? joinUrl(API_BASE, e.event_banner)
    : joinUrl(API_BASE, 'event-banner/default-event-banner.svg'),
});

export async function fetchAdminEventsPaged({ status, page = 1, pageSize = 10 } = {}) {
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  const params = new URLSearchParams();
  if (status) params.append("status", status);
  params.append("page", String(page));
  params.append("pageSize", String(pageSize));

  const res = await api.get(`/events/admin?${params.toString()}`);
  const data = Array.isArray(res.data?.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  const meta = res.data?.meta;
  return {
    data: (data || []).map(mapEvent),
    meta,
  };
}

export async function fetchPendingEvents() {
  // Ensure we have the latest token
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  console.log("Making API call to: /events/admin?status=Pending");
  console.log("With token:", currentToken ? "Present" : "Missing");

  try {
    const res = await api.get("/events/admin?status=Pending");
    console.log("Pending Events API Response:", res);
    console.log("Pending Events Data:", res.data);
    const raw = Array.isArray(res.data?.data) ? res.data.data : res.data;
    return (raw || []).map(mapEvent);
  } catch (error) {
    console.error("Pending Events API Error:", error.response?.status, error.response?.data);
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

export async function fetchEventActivities(eventId) {
  const res = await api.get(`/events/${encodeURIComponent(eventId)}/activities`);
  return res.data?.data ?? res.data;
}

export async function approveEvent(eventId) {
  const res = await api.patch(`/events/admin/${encodeURIComponent(eventId)}/approve`);
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

export async function rejectEvent(eventId, payload = { reason: "" }) {
  const res = await api.patch(`/events/admin/${encodeURIComponent(eventId)}/disapprove`, payload);
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

// Request changes with message { message: string }
export async function requestChanges(eventId, payload = { reason: "" }) {

  const res = await api.patch(`/events/admin/${encodeURIComponent(eventId)}/request-changes`, payload);
  const e = res.data?.data ?? res.data;
  return mapEvent(e);
}

export async function fetchEventsByStatus(status) {
  // Ensure we have the latest token
  const currentToken = localStorage.getItem("accessToken");
  if (currentToken) {
    api.defaults.headers.common["Authorization"] = `Bearer ${currentToken}`;
  }

  console.log("Making API call to:", `/events/admin?status=${encodeURIComponent(status)}`);
  console.log("With token:", currentToken ? "Present" : "Missing");

  try {
    const res = await api.get(`/events/admin?status=${encodeURIComponent(status)}`);
    console.log("API Response:", res);
    console.log("API Data:", res.data);
    return res.data.data || res.data; // Handle both nested and direct data structures
  } catch (error) {
    console.error("API Error:", error.response?.status, error.response?.data);
    throw error;
  }
}

// Fetch events that need admin review (Pending with null disapproval_reason)
export async function fetchEventsForReview() {
  const res = await api.get("/events/admin?status=Pending");
  // Filter for events that need review (null disapproval_reason)
  const events = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  const e = events.filter(event => event.disapproval_reason === null);
  return mapEvent(e);
}

// Fetch events that admin requested changes for (Disapproved with feedback)
export async function fetchEventsWithRequestedChanges() {
  const res = await api.get("/events/admin?status=Disapproved");
  // Filter for events with requested changes (non-null disapproval_reason)
  const events = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  return events.filter(event => event.disapproval_reason !== null);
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
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.search) queryParams.append('search', params.search);
  if (params.status) queryParams.append('status', params.status);
  if (params.role) queryParams.append('role', params.role);

  console.log("Fetching users with params:", params);

  try {
    const res = await api.get(`/users/admin?${queryParams.toString()}`);
    console.log("Users API Response:", res);
    return res.data;
  } catch (error) {
    console.error("Users API Error:", error.response?.status, error.response?.data);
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
    const res = await api.patch(`/users/admin/${encodeURIComponent(userId)}/status`, {
      verified_status: isActive
    });
    console.log("Toggle status response:", res);
    return res.data;
  } catch (error) {
    console.error("Toggle status error:", error.response?.status, error.response?.data);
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
    const res = await api.get(`/users/admin/${encodeURIComponent(userId)}/profile`);
    console.log("User profile response:", res);
    return res.data;
  } catch (error) {
    console.error("User profile error:", error.response?.status, error.response?.data);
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
      adminEvents: adminEvents.data.data || adminEvents.data
    };
  } catch (error) {
    console.error("API Test failed:", error.response?.status, error.response?.data);
    return { success: false, error: error.response?.data || error.message };
  }
}

export async function fetchCategories() {
  const res = await api.get("/categories");
  return res.data.data || res.data;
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

export default api;
