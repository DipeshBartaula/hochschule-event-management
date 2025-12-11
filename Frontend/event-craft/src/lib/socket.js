import { io } from "socket.io-client";


const WS_URL = import.meta.env.VITE_WS_BASE_URL || 'https://gdsd-project-group-3.onrender.com';

export const socket = io(WS_URL, {
  autoConnect: false,
});