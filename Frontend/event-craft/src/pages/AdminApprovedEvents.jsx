import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaCheckCircle, FaClock, FaTimesCircle } from "react-icons/fa";
import * as api from "../lib/api"; // import all so we can check available functions

// fallback mock import (used only if api doesn't provide a list function)
import { MOCK_EVENTS } from "../data/mockEvents";

export default function AdminApprovedEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        // Prefer an API function to fetch by status if available
        if (typeof api.fetchEventsByStatus === "function") {
          const data = await api.fetchEventsByStatus("Confirmed");
          if (!mounted) return;
          setEvents(Array.isArray(data) ? data : []);
          return;
        }

        // If there's a generic fetchAllEvents, use it and filter
        if (typeof api.fetchAllEvents === "function") {
          const all = await api.fetchAllEvents();
          if (!mounted) return;
          setEvents(Array.isArray(all) ? all.filter((e) => (e.status || "").toLowerCase() === "confirmed") : []);
          return;
        }

        // If only fetchPendingEvents exists, try to call it (but it likely won't return approved)
        if (typeof api.fetchPendingEvents === "function" && typeof api.fetchEventsByStatus !== "function") {
          // try calling fetchAllEvents name fallback (in case it's called fetchPendingEvents but returns all in your backend)
          const maybeAll = await api.fetchPendingEvents();
          if (!mounted) return;
          if (Array.isArray(maybeAll)) {
            setEvents(maybeAll.filter((e) => (e.status || "").toLowerCase() === "confirmed"));
            return;
          }
        }

        // Last fallback: use mock data directly (works in mock mode)
        const mock = Array.isArray(MOCK_EVENTS) ? MOCK_EVENTS.filter((e) => ((e.status || "").toLowerCase() === "confirmed" || (e.status || "").toLowerCase() === "approved")) : [];
        if (!mounted) return;
        setEvents(mock);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load approved events");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => (mounted = false);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={"approved"}
        setActiveView={() => {}}
        menuItems={[
          { id: "pending-events", label: "Pending Events", icon: <FaClock />, path: "/admin/pending-events" },
          { id: "approved", label: "Approved", icon: <FaCheckCircle />, path: "/admin/approved-events" },
          { id: "rejected", label: "Rejected", icon: <FaTimesCircle />, path: "/admin/rejected-events" },
        ]}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-semibold mb-6">Approved Events</h1>

            {loading && <div className="text-gray-500">Loading events…</div>}
            {!loading && events.length === 0 && (
              <div className="text-gray-500">No approved events found.</div>
            )}

            <div className="grid gap-4">
              {events.map((ev) => (
                <div key={ev.eventId} className="flex items-center gap-4 bg-white shadow-sm border rounded-md p-4">
                  <img
                    src={ev.eventThumbnail}
                    alt={ev.eventName}
                    className="w-40 h-28 object-cover rounded-md flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="text-lg font-semibold">{ev.eventName}</div>
                    <div className="text-sm text-gray-500 mt-1">
                      {ev.eventDate} • {ev.startTime} • {ev.location}
                    </div>
                    <div className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {ev.description}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => nav(`/admin/events/${ev.eventId}`)}
                      className="px-4 py-2 rounded-md border bg-white text-sm hover:bg-gray-50"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
