// src/App.tsx
import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import apiConfig from "../config/api";

function Chat() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userId = searchParams.get("userId");
  const toUserId = userId === "1" ? "2" : "1";

  const eventName = searchParams.get("eventName") || "";

  useEffect(() => {
    if (!userId) {
      navigate("/chat-selection");
    }
  }, [userId, navigate]);

  // Initialize socket with userId
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionBlocked, setConnectionBlocked] = useState(false);
  const [blockedMessage, setBlockedMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [otherUserConnected, setOtherUserConnected] = useState(false);
  const [otherUserConnectedAt, setOtherUserConnectedAt] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const wsUrl = apiConfig.WS_BASE_URL || window.location.origin;
    const newSocket = io(wsUrl, {
      path: apiConfig.WS_PATH,
      query: { userId: userId },
    });

    setSocket(newSocket);

    function onConnect() {
      setIsConnected(true);
      setConnectionBlocked(false);
      console.log(`User ${userId} connected to server!`);
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    function onConnectionBlocked(data) {
      console.log("Connection blocked:", data);
      setConnectionBlocked(true);
      setBlockedMessage(data.message);
    }

    function onConnectionAllowed(data) {
      console.log("Connection allowed:", data);
      setConnectionBlocked(false);
    }

    function onPrivateMessage(value) {
      console.log("Received private message:", value);
      setMessages((previous) => [
        ...previous,
        { message: value, isOwn: false, timestamp: new Date() },
      ]);
    }

    function onUserConnected(data) {
      console.log("User connected:", data);
      if (data.userId !== userId) {
        setOtherUserConnected(true);
        setOtherUserConnectedAt(new Date(data.connectedAt));
      }
    }

    function onUserDisconnected(data) {
      console.log("User disconnected:", data);
      if (data.userId !== userId) {
        setOtherUserConnected(false);
        setOtherUserConnectedAt(null);
      }
    }

    newSocket.on("connect", onConnect);
    newSocket.on("disconnect", onDisconnect);
    newSocket.on("connection-blocked", onConnectionBlocked);
    newSocket.on("connection-allowed", onConnectionAllowed);
    newSocket.on("privateMessage", onPrivateMessage);
    newSocket.on("user-connected", onUserConnected);
    newSocket.on("user-disconnected", onUserDisconnected);

    return () => {
      newSocket.off("connect", onConnect);
      newSocket.off("disconnect", onDisconnect);
      newSocket.off("connection-blocked", onConnectionBlocked);
      newSocket.off("connection-allowed", onConnectionAllowed);
      newSocket.off("privateMessage", onPrivateMessage);
      newSocket.off("user-connected", onUserConnected);
      newSocket.off("user-disconnected", onUserDisconnected);
      newSocket.close();
    };
  }, [userId]);

  const sendMessage = () => {
    if (inputValue && socket) {
      socket.emit("privateMessage", { toUserId, message: inputValue });
      setMessages((previous) => [
        ...previous,
        { message: inputValue, isOwn: true, timestamp: new Date() },
      ]);
      setInputValue("");
    }
  };

  if (!userId) {
    return null;
  }

  if (connectionBlocked) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 p-10 flex items-center justify-center">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-400 border-2 border-red-700 rounded-2xl p-8 shadow-lg text-center">
            <h1 className="text-3xl font-bold text-grey-200 mb-4">
              ⛔ Chat Unavailable
            </h1>
            <p className="text-red-100 mb-6 text-lg">{blockedMessage}</p>
            <p className="text-grey-200 mb-8">
              Please try again after the other user disconnects.
            </p>
            <button
              onClick={() => navigate("/chat-selection")}
              className="px-8 py-3 bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-600 transition-colors"
            >
              Back to Chat Selection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-10">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-800 rounded-2xl p-8 shadow-lg">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white">{eventName} Event Chat</h1>
              <p className="text-gray-400 mt-2">Inbox of User : {toUserId}</p>
            </div>
            <div className="text-right">
              <p
                className={`text-lg font-semibold ${
                  isConnected ? "text-green-400" : "text-red-400"
                }`}
              >
                {isConnected ? "🟢 Connected" : "🔴 Disconnected"}
              </p>
            </div>
          </div>

          <div className="bg-gray-700 rounded-lg p-6 mb-6 h-96 overflow-y-auto border-2 border-gray-600">
            {messages.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No messages yet. Start the conversation!
              </p>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      msg.isOwn ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        msg.isOwn
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-600 text-gray-100"
                      }`}
                    >
                      <p className="break-words">{msg.message}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-4 mb-6">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 border-2 border-gray-600 bg-gray-700 text-gray-100 rounded-lg placeholder-gray-400 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={sendMessage}
              className="px-6 py-3 bg-indigo-600 border-2 border-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chat;
