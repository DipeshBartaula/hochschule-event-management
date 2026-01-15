import api from "./api";

export async function getCoffeeBuddiesTags() {
  const res = await api.get("/coffee-buddies/tags");
  return res.data;
}
export async function createOrUpdateProfile(payload) {
  const res = await api.post("/coffee-buddies/profile", payload);
  return res.data;
}
export async function getMyProfile() {
  const res = await api.get("/coffee-buddies/profile");
  return res.data;
}
export async function getMatches() {
  const res = await api.get(`/coffee-buddies/matches`);
  return res.data;
}

export async function sendConnectionRequest(userId, message = "") {
  const res = await api.post(`/coffee-buddies/request/${userId}`, { message });
  return res.data;
}
export async function respondToRequest(requestId, action) {
  const res = await api.put(`/coffee-buddies/request/${requestId}`, { action });
  return res.data;
}

export async function getConnections() {
  const res = await api.get("/coffee-buddies/connections");
  return res.data;
}
export async function getRequests() {
  const res = await api.get(`/coffee-buddies/requests`);
  return res.data;
}
