import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { fetchPendingEvents } from "../lib/api";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaClock, FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export default function AdminPendingEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchPendingEvents();
        if (mounted) setEvents(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load events");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Sidebar expects props similar to your user dashboard; adjust if needed */}
      <Sidebar
        activeView={"pending-events"}
        setActiveView={() => {}}
        menuItems={[
          { id: "pending-events", label: "Pending Events",icon: <FaClock />, path: "/admin/pending-events" },
          { id: "approved", label: "Approved",icon: <FaCheckCircle />, path: "/admin/approved-events" },
          { id: "rejected", label: "Rejected",icon: <FaTimesCircle />, path: "/admin/rejected-events" },
        ]}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-semibold mb-6">Pending Events for Approval</h1>

            {loading && <div className="text-gray-500">Loading events…</div>}
            {!loading && events.length === 0 && (
              <div className="text-gray-500">No pending events found.</div>
            )}

            <div className="grid gap-4">
              {events.map((ev) => (
                <div key={ev.event_id} className="flex items-center gap-4 bg-white shadow-sm border rounded-md p-4">
                  <img
                    src={ev.eventThumbnail}
                    alt={ev.eventName}
                    className="w-40 h-28 object-cover rounded-md flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="text-lg font-semibold">{ev.eventName}</div>
                    <div className="text-sm text-gray-500 mt-1">
                       {new Date(ev.event_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })}• {new Date(ev.event_time).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
      })} • {ev.location}
                    </div>
                    <div className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {ev.description}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => nav(`/admin/events/${ev.event_id}`)}
                      className="px-4 py-2 rounded-md border bg-white text-sm hover:bg-gray-50"
                    >
                      View
                    </button>
                    <button
                      onClick={() => nav(`/admin/events/${ev.event_id}?action=quick-approve`)}
                      className="px-4 py-2 rounded-md bg-green-600 text-white text-sm hover:bg-green-700"
                    >
                      Quick Approve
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
