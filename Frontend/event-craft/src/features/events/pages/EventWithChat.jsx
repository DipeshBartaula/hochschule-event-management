import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaCalendarAlt,
  FaComments,
  FaCoffee,
  FaUserFriends,
} from "react-icons/fa";
import EventList from "../components/EventList";
import EventChat from "../../chat/components/EventChat";
import apiService from "../../../services/api";
import Sidebar from "../../../components/dashboard/Sidebar";
import DashboardHeader from "../../../components/dashboard/DashboardHeader";
export default function EventsWithChat() {
  const location = useLocation();
  const navigate = useNavigate();
  const search = new URLSearchParams(location.search);
  const userKey = search.get("user") || "1";
  const userConfigs = {
    "1": { id: 1, name: "User 1" },
    "2": { id: 2, name: "User 2" },
    "3": { id: 3, name: "User 3" },
  };
  const { id: userId, name: userName } = userConfigs[userKey];
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await apiService.getAllEvents();
        setEvents(data);
      } catch (error) {
        console.error("Failed to fetch events for chat:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [activeView, setActiveView] = useState("event-chats");
  const userMenuItems = [
    { id: "home", label: "Home", icon: <FaHome />, path: "/" },
    { id: "my-events", label: "My Events", icon: <FaCalendarAlt />, path: "/user-dashboard?view=my-events" },
    { id: "event-chats", label: "Event Chats", icon: <FaComments />, path: "/user-dashboard/chat?user=1" },
    { id: "coffee", label: "Coffee Buddies", icon: <FaCoffee />, path: "/user-dashboard?view=coffee" },
  ];
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const eventIdFromUrl = params.get("eventId");
    if (eventIdFromUrl) {
      setSelectedEventId(Number(eventIdFromUrl));
      setActiveView("event-chats");
    }
  }, [location.search]);
  const handleOpenChat = (eventId) => {
    setSelectedEventId(eventId);
    setActiveView("event-chats");
    const params = new URLSearchParams(location.search);
    params.set("eventId", String(eventId));
    if (!params.get("user")) {
      params.set("user", userKey);
    }
    navigate(`/user-dashboard/chat?${params.toString()}`, { replace: true });
  };
  const renderContent = () => {
    switch (activeView) {
      case "event-chats":
        return (
          <div className="flex min-h-[calc(100vh-160px)] flex-col bg-slate-50 md:flex-row rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="w-full border-b border-slate-200 bg-white p-4 flex flex-col md:border-b-0 md:border-r md:w-2/5 lg:w-1/3">
              <h1 className="mb-1 text-lg font-semibold text-slate-900">
                My Events – Group Chat
              </h1>
              <div className="h-1 w-12 rounded-full bg-emerald-500 mb-4" />
              <div className="space-y-3 overflow-y-auto md:flex-1">
                <EventList events={events} onOpenChat={handleOpenChat} />
              </div>
            </div>
            <div className="w-full flex-1 p-3 md:p-4 md:w-3/5 lg:w-2/3 bg-slate-50">
              {selectedEventId ? (
                <div className="h-[60vh] md:h-[calc(100vh-200px)]">
                  <EventChat
                    eventId={selectedEventId}
                    userId={userId}
                    userName={userName}
                  />
                </div>
              ) : (
                <div className="flex h-[40vh] md:h-full items-center justify-center text-slate-400 text-sm">
                  Select an event to open the group chat.
                </div>
              )}
            </div>
          </div>
        );
      case "coffee":
        return (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <FaCoffee size={48} className="mb-4 text-gray-300" />
            <p className="text-lg">Coffee Buddies coming soon…</p>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <FaUserFriends size={48} className="mb-4 text-gray-300" />
            <p className="text-lg">Select an item from the menu</p>
          </div>
        );
    }
  };
  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        menuItems={userMenuItems}
      />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={userName} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
}
