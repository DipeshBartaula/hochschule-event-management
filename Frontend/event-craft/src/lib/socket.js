import { io } from "socket.io-client";

export const WS_URL = import.meta.env.VITE_WS_BASE_URL || "";
export const WS_PATH = import.meta.env.VITE_WS_PATH || "/socket.io";

export const socket = io(WS_URL, {
  autoConnect: false,
  path: WS_PATH,
});
