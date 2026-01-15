import { io } from "socket.io-client";
import { WS_URL, WS_PATH } from "./socket";

export const notificationSocket = io(`${WS_URL}/notifications`, {
  autoConnect: false,
  path: WS_PATH,
});

export function connectNotificationSocket(token) {
  if (!token) {
    console.warn("No token provided for notification socket");
    return;
  }

  console.log("Connecting notification socket...");

  notificationSocket.auth = { token };
  notificationSocket.connect();

  notificationSocket.on("connect", () => {
    console.log("Notification socket connected");
  });

  notificationSocket.on("disconnect", () => {
    console.log("Notification socket disconnected");
  });

  notificationSocket.on("connect_error", (error) => {
    console.error("Notification socket connection error:", error.message);
  });
}

export function disconnectNotificationSocket() {
  if (notificationSocket.connected) {
    notificationSocket.disconnect();
  }
}
