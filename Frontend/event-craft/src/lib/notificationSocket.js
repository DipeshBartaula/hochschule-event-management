import { io } from "socket.io-client";
import { WS_URL, WS_PATH } from "./socket";

// Debug: Log socket configuration
console.log("Notification socket config:", {
  url: `${WS_URL}/notifications`,
  path: WS_PATH,
});

export const notificationSocket = io(WS_URL, {
  autoConnect: false,
  path: WS_PATH + "/notifications",
});

export function connectNotificationSocket(token) {
  if (!token) {
    console.warn("No token provided for notification socket");
    return;
  }

  console.log("Connecting notification socket...");
  console.log("Token (first 20 chars):", token.substring(0, 20) + "...");

  notificationSocket.auth = { token };
  notificationSocket.connect();

  notificationSocket.on("connect", () => {
    console.log("Notification socket connected, id:", notificationSocket.id);
  });

  notificationSocket.on("disconnect", (reason) => {
    console.log("Notification socket disconnected, reason:", reason);
  });

  notificationSocket.on("connect_error", (error) => {
    console.error("Notification socket connection error:", error.message);
    console.error("Full error:", error);
  });
}

export function disconnectNotificationSocket() {
  if (notificationSocket.connected) {
    notificationSocket.disconnect();
  }
}
