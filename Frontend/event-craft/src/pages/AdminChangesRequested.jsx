import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaExclamationTriangle, FaClock, FaCheckCircle, FaTimesCircle, FaCog, FaUsers, FaCalendarAlt, FaMapMarkerAlt, FaUser } from "react-icons/fa";
import { fetchEventsWithRequestedChanges } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import { formatEventDate, formatEventTime } from "../utils/dateUtils";

export default function AdminChangesRequested() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const nav = useNavigate();

  const IMAGE_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://gdsd-project-group-3.onrender.com/';

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchEventsWithRequestedChanges();
        console.log("Changes requested events data:", data);
        if (mounted) setEvents(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load events with requested changes");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={"changes-requested"}
        setActiveView={() => { }}
        menuItems={[
          { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
          { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
          { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
          { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
          { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
          { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
        ]}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-semibold mb-6">Events with Requested Changes</h1>
            <p className="text-gray-600 mb-6">
              These events are pending and have feedback from admin that needs to be addressed by the event owner.
            </p>

            {loading && <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="your changes requested events" />
            </div>}
            {!loading && events.length === 0 && (
              <div className="text-gray-500">No events with requested changes found.</div>
            )}

            <div className="grid gap-4">
              {events.map((ev) => (
                <div key={ev.event_id} className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="absolute left-0 top-0 h-full w-1 bg-orange-500" />
                  <div className="ml-1 p-4 flex items-center gap-4">
                    <img
                      src={
                        ev.event_banner
                          ? `${IMAGE_BASE_URL}${ev.event_banner}`
                          : "/placeholder-event.jpg"
                      }
                      alt={ev.title}
                      className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="text-lg font-semibold text-slate-900">{ev.title}</div>
                        <span className="inline-flex items-center rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-orange-700">
                          CHANGES REQUESTED
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 mb-2">
                        <div className="flex items-center gap-1">
                          <FaCalendarAlt className="text-slate-400" />
                          <span>{formatEventDate(ev.event_date)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FaClock className="text-slate-400" />
                          <span>{formatEventTime(ev.event_start_time)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FaMapMarkerAlt className="text-slate-400" />
                          <span>{ev.location}</span>
                        </div>
                      </div>
                      {ev.User && (
                        <div className="flex items-center gap-1 text-sm text-slate-500 mb-2">
                          <FaUser className="text-slate-400" />
                          <span>{ev.User.full_name}</span>
                        </div>
                      )}
                      <div className="text-sm text-slate-600 mb-3 line-clamp-2">
                        {ev.description}
                      </div>
                      {ev.disapproval_reason && (
                        <div className="text-sm text-orange-700 p-3 bg-orange-50 rounded-lg">
                          <div className="flex items-start gap-2">
                            <FaExclamationTriangle className="text-orange-600 mt-0.5 flex-shrink-0" />
                            <div>
                              <strong>Changes Requested:</strong>
                              <div className="mt-1">{ev.disapproval_reason}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => nav(`/admin/events/${ev.event_id}`)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => nav(`/admin/events/${ev.event_id}/view`)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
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

