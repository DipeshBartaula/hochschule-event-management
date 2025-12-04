import { io } from "socket.io-client";

export const socket = io("https://gdsd-project-group-3.onrender.com", {
  autoConnect: false,
});