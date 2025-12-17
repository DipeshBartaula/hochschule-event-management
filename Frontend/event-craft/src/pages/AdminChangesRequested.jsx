import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { fetchAdminEventsPaged } from "../lib/api";
import { FaClock, FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaUsers, FaCog, FaTachometerAlt, FaComments } from "react-icons/fa";
import chatService from "../features/chat/api/chatService";
import { fetchEventsWithRequestedChanges } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import EventCard from "../components/admin/EventCard";
import Pagination from "../components/admin/Pagination";
import { ADMIN_PAGE_SIZE } from "../config/adminConfig";

export default function AdminChangesRequested() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const nav = useNavigate();

  const formatUtcHHmm = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const [totalEvents, setTotalEvents] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const response = await fetchEventsWithRequestedChanges({ page: currentPage, pageSize: ADMIN_PAGE_SIZE });
        console.log("changes requested events response:", response);

        const eventsData = response.events || response;
        if (!mounted) return;

        setEvents(Array.isArray(eventsData) ? eventsData : []);
        setTotalEvents(response.total || (Array.isArray(eventsData) ? eventsData.length : 0));
      } catch (err) {
        console.error(err);
        toast.error("Failed to load events with requested changes");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => (mounted = false);
  }, [currentPage]);

  const totalPages = Math.ceil(totalEvents / ADMIN_PAGE_SIZE);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChat = async (eventId, ownerName) => {
    try {
      if (!user) return;

      const chatGroup = await chatService.startPrivateChatWithOwner({
        senderId: user.user_id,
        eventId: eventId,
      });

      nav('/admin/messages', {
        state: {
          targetChatId: chatGroup.chat_group_id
        }
      });
    } catch (error) {
      console.error('Failed to start chat:', error);
      toast.error('Failed to start chat with event owner');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar
        activeView={"changes-requested"}
        setActiveView={() => { }}
        menuItems={[
          { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
          { id: "messages", label: "Messages", icon: FaComments, path: "/admin/messages" },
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
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold">Events with Requested Changes</h1>
              <div className="text-sm text-slate-500">
                {totalEvents} total event{totalEvents !== 1 ? 's' : ''}
              </div>
            </div>

            {loading && <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="events with requested changes" />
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
                        ev.eventThumbnail || "/placeholder-event.jpg"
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
                      <div className="text-sm text-slate-500 mb-2">
                        {new Date(ev.event_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })} • {formatUtcHHmm(ev.event_start_time)} – {formatUtcHHmm(ev.event_end_time)} • {ev.location}
                      </div>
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

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className={`px-4 py-2 rounded-lg border text-sm font-semibold ${
                    page <= 1 ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 cursor-pointer"
                  }`}
                >
                  Previous
                </button>
                <div className="text-sm text-gray-600">
                  Page <span className="font-semibold text-gray-900">{page}</span> of{" "}
                  <span className="font-semibold text-gray-900">{totalPages}</span>
                </div>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className={`px-4 py-2 rounded-lg border text-sm font-semibold ${
                    page >= totalPages ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 cursor-pointer"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
