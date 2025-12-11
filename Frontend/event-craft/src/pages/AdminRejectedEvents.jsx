import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaTimesCircle, FaClock, FaCheckCircle } from "react-icons/fa";
import * as api from "../lib/api";
import { MOCK_EVENTS } from "../data/mockEvents";

export default function AdminRejectedEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        if (typeof api.fetchEventsByStatus === "function") {
          const data = await api.fetchEventsByStatus("Disapproved"); // adapt if your backend uses "rejected"
          if (!mounted) return;
          setEvents(Array.isArray(data) ? data : []);
          return;
        }

        if (typeof api.fetchAllEvents === "function") {
          const all = await api.fetchAllEvents();
          if (!mounted) return;
          setEvents(Array.isArray(all) ? all.filter((e) => (e.status || "").toLowerCase() === "Disapproved" || (e.status || "").toLowerCase() === "Disapproved") : []);
          return;
        }

        if (typeof api.fetchPendingEvents === "function") {
          const maybeAll = await api.fetchPendingEvents();
          if (!mounted) return;
          if (Array.isArray(maybeAll)) {
            setEvents(maybeAll.filter((e) => ((e.status || "").toLowerCase() === "Disapproved" || (e.status || "").toLowerCase() === "Disapproved")));
            return;
          }
        }

        // fallback to mock
        const mock = Array.isArray(MOCK_EVENTS) ? MOCK_EVENTS.filter((e) => ((e.status || "").toLowerCase() === "Disapproved" || (e.status || "").toLowerCase() === "Disapproved")) : [];
        if (!mounted) return;
        setEvents(mock);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load rejected events");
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
        activeView={"Disapproved"}
        setActiveView={() => {}}
        menuItems={[
          { id: "pending-events", label: "Pending Events", icon: <FaClock />, path: "/admin/pending-events" },
          { id: "approved", label: "Approved", icon: <FaCheckCircle />, path: "/admin/approved-events" },
          { id: "Disapproved", label: "Rejected", icon: <FaTimesCircle />, path: "/admin/rejected-events" },
        ]}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-semibold mb-6">Rejected / Cancelled Events</h1>

            {loading && <div className="text-gray-500">Loading events…</div>}
            {!loading && events.length === 0 && (
              <div className="text-gray-500">No rejected events found.</div>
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
                      onClick={() => nav(`/admin/events/${ev.event_id}/view`)}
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
