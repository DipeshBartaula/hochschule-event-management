import axios from "axios";
import { MOCK_EVENTS } from "../data/mockEvents";


const USE_MOCK = false; 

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

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

export async function registerUser(payload) {
  const res = await api.post("/auth/signin", payload);
  return res;
}

export async function fetchPendingEvents() {
  
  const res = await api.get("/events?status=Pending");
  return res.data;
}

export async function fetchEventById(eventId) {
 
  const res = await api.get(`/events/${eventId}`);
  return res.data;
}

export async function approveEvent(eventId) {

  const res = await api.patch(`events/admin/${encodeURIComponent(eventId)}/approve`);
  return res.data;
}

export async function rejectEvent(eventId, payload = { reason: "" }) {

  const res = await api.patch(`events/admin/${encodeURIComponent(eventId)}/disapprove`, payload);
  return res.data;
}

// Request changes with message { message: string }
export async function requestChanges(eventId, payload = { reason: "" }) {

  const res = await api.patch(`/events/admin/${encodeURIComponent(eventId)}/request-changes`, payload);
  return res.data;
}

export async function fetchEventsByStatus(status) {
  const res = await api.get(`/events/admin?status=${encodeURIComponent(status)}`);
  return res.data;
}

export async function fetchAllEvents() {

  const res = await api.get("/events");
  return res.data;
}

export default api;
