import axios from "axios";
import { MOCK_EVENTS } from "../data/mockEvents";


// Toggle: use mock data (true) or real backend (false)
const USE_MOCK = true; // <-- set to false to call real backend

// Use environment variable for API URL, fallback to localhost for development
const API_BASE = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';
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



// small helper to simulate latency for mock responses
const wait = (ms) => new Promise((res) => setTimeout(res, ms));



export async function registerUser(payload) {
  if (USE_MOCK) {
    await wait(400);

    // Here we simulate common backend responses.
    // -- If email already exists we can return a 400-like structure
    const email = (payload.email || "").toLowerCase();
    if (email === "taken@hs-fulda.de") {
      // simulate server validation error
      return {
        status: 400,
        data: { message: "Email already registered", errors: { email: ["already taken"] } }
      };
    }

    // If the mock should auto-login and return token/user, simulate that for certain emails:
    if (email === "autologin@hs-fulda.de") {
      return {
        status: 201,
        data: {
          message: "Registered and auto-logged (mock)",
          token: "MOCK_JWT_TOKEN_ABC123",
          user: {
            id: 999,
            fullName: payload.fullName,
            email,
            role: payload.role || "User",
          }
        }
      };
    }

    // Default mock success (no token)
    return {
      status: 201,
      data: { message: "Registered (mock). Please login." }
    };
  }

  // Real backend path
  const res = await api.post("/auth/signin", payload);
  console.log("result is",res, "and payload was",payload)
  return res;
}
/**
 * NOTE about statuses:
 * Your MOCK_EVENTS use status like 'Confirmed', 'Waitlist', 'Cancelled'.
 * For "pending for admin approval" you might want to filter a particular status
 * (e.g. 'Pending' or 'Waitlist'). Adjust the filter below to match your real data.
 */

// Fetch list of pending events (mock or real)
export async function fetchPendingEvents() {
  if (USE_MOCK) {
    await wait(200);
    // Customize this filter to match what "pending" means in your app.
    // For example, if 'status' === 'Waitlist' means needs approval, filter that.
    return MOCK_EVENTS.filter((e) => e.status === "Waitlist" || e.status === "Pending");
  }
  const res = await api.get("/events?status=pending");
  return res.data;
}

// Fetch event by id (mock or real)
export async function fetchEventById(eventId) {
  if (USE_MOCK) {
    await wait(150);
    // Mock uses eventId property
    return MOCK_EVENTS.find((e) => +e.eventId === +eventId) || null;
  }
  const res = await api.get(`/events/${eventId}`);
  return res.data;
}

// Approve event
export async function approveEvent(eventId) {
  if (USE_MOCK) {
    await wait(150);
    // Optionally mutate the mock so subsequent fetch sees it as approved:
    const ev = MOCK_EVENTS.find((e) => +e.eventId === +eventId);
    if (ev) ev.status = "Confirmed";
    return { success: true };
  }
  const res = await api.patch(`/admin/${encodeURIComponent(eventId)}/approve`);
  return res.data;
}

// Reject event with reason { reason: string }
export async function rejectEvent(eventId, payload = { reason: "" }) {
  if (USE_MOCK) {
    await wait(150);
    const ev = MOCK_EVENTS.find((e) => +e.eventId === +eventId);
    if (ev) ev.status = "Cancelled"; // or "Rejected" per your domain
    // could also attach ev.rejectionReason = payload.reason in mock
    if (ev) ev.rejectionReason = payload.reason;
    return { success: true };
  }
  const res = await api.patch(`/admin/${encodeURIComponent(eventId)}/disapprove`, payload);
  return res.data;
}

// Request changes with message { message: string }
export async function requestChanges(eventId, payload = { message: "" }) {
  if (USE_MOCK) {
    await wait(150);
    const ev = MOCK_EVENTS.find((e) => +e.eventId === +eventId);
    if (ev) {
      // attach a field for mock to show request was made
      ev.requestedChanges = ev.requestedChanges || [];
      ev.requestedChanges.push({ message: payload.message, when: new Date().toISOString() });
    }
    return { success: true };
  }
  const res = await api.patch(`/events/admin/${encodeURIComponent(eventId)}/request-changes`, payload);
  return res.data;
}

/* ---------------------------
   NEW: fetchEventsByStatus
   Returns events whose status matches (case-insensitive)
   --------------------------- */
export async function fetchEventsByStatus(status) {
  if (USE_MOCK) {
    await wait(150);
    const wanted = (status || "").toLowerCase();
    return MOCK_EVENTS.filter((e) => (e.status || "").toLowerCase() === wanted);
  }
  const res = await api.get(`/events/admin?status=${encodeURIComponent(status)}`);
  return res.data;
}

/* ---------------------------
   NEW: fetchAllEvents
   Returns all events (mock or backend)
   --------------------------- */
export async function fetchAllEvents() {
  if (USE_MOCK) {
    await wait(150);
    // Return a shallow copy to avoid accidental mutation from caller.
    return [...MOCK_EVENTS];
  }
  const res = await api.get("/events");
  return res.data;
}

export default api;
