const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const WS_PATH = import.meta.env.VITE_WS_PATH || '/socket.io';
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || ''; // Empty means use window.location.origin

export default {
  API_BASE_URL,
  WS_BASE_URL,
  WS_PATH,
};
