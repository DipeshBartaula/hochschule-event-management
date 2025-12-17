import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { fetchAdminEventsPaged } from "../lib/api";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaClock, FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaUsers, FaCog } from "react-icons/fa";
import Spinner from "../components/dashboard/Spinner";

const FIELD_LABELS = {
  eventTitle: "Title",
  eventDescription: "Description",
  eventCategory: "Category",
  eventDate: "Date",
  eventStartTime: "Start Time",
  eventEndTime: "End Time",
  eventBanner: "Banner",
  petsAllowed: "Pets Allowed",
  specialArrangements: "Special Arrangements",
  eventLocation: "Location",
  maxParticipants: "Max Participants",
  price: "Price",
  latitude: "Latitude",
  longitude: "Longitude",
  eventType: "Event Type",
};

export default function AdminPendingEvents() {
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

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetchAdminEventsPaged({ status: "Pending", page, pageSize });
        const data = res?.data || [];
        // Pending review should be "Pending" with no feedback (legacy safety filter)
        const eventsForReview = data.filter(
          (ev) => ev.disapproval_reason === null || ev.disapproval_reason === undefined,
        );
        if (mounted) {
          setEvents(eventsForReview);
          setMeta(res?.meta || null);
        }
      } catch (e) {
        console.error(e);
        toast.error("Failed to load events");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, [page]);

  const totalPages = meta?.totalPages || 1;

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Sidebar expects props similar to your user dashboard; adjust if needed */}
      <Sidebar
        activeView={"pending-events"}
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
            <h1 className="text-2xl font-semibold mb-6">Pending Events for Approval</h1>

            {loading && <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="your events pending for approval" />
            </div>}
            {!loading && events.length === 0 && (
              <div className="text-gray-500">No pending events found.</div>
            )}

            <div className="grid gap-4">
              {events.map((ev) => (
                <div key={ev.event_id} className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="absolute left-0 top-0 h-full w-1 bg-blue-500" />
                  <div className="ml-1 p-4 flex items-center gap-4">
                    <img
                      src={ev.eventThumbnail || '/placeholder-event.jpg'}
                      alt={ev.title}
                      className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="text-lg font-semibold text-slate-900">{ev.title}</div>
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                          PENDING REVIEW
                        </span>
                      </div>
                      <div className="text-sm text-slate-500 mb-2">
                        {new Date(ev.event_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })} • {formatUtcHHmm(ev.event_start_time)} – {formatUtcHHmm(ev.event_end_time)} • {ev.location}
                      </div>
                      <div className="text-sm text-slate-600 line-clamp-2">
                        {ev.description}
                      </div>
                      {(() => {
                        const oc = ev.owner_change_fields;
                        const fields = Array.isArray(oc) ? oc : (oc && Array.isArray(oc.fields) ? oc.fields : []);
                        const activityChanges = !Array.isArray(oc) && Array.isArray(oc?.activityChanges) ? oc.activityChanges : [];
                        const activitySummary = activityChanges.reduce((acc, c) => {
                          const t = (c?.type || 'update').toLowerCase();
                          acc[t] = (acc[t] || 0) + 1;
                          return acc;
                        }, {});

                        if ((!fields || fields.length === 0) && activityChanges.length === 0) return null;
                        return (
                        <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2">
                          <p className="text-xs font-semibold text-amber-700">Updated by organizer after rejection</p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {fields.map((field) => (
                              <span
                                key={field}
                                className="rounded-full bg-white px-2 py-1 text-[11px] font-medium text-amber-700 border border-amber-200"
                              >
                                {FIELD_LABELS[field] || field}
                              </span>
                            ))}
                            {activityChanges.length > 0 && (
                              <span className="rounded-full bg-white px-2 py-1 text-[11px] font-medium text-amber-700 border border-amber-200">
                                Activities: {activitySummary.create ? `+${activitySummary.create} ` : ''}
                                {activitySummary.update ? `~${activitySummary.update} ` : ''}
                                {activitySummary.delete ? `-${activitySummary.delete}` : ''}
                              </span>
                            )}
                          </div>
                        </div>
                        );
                      })()}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => nav(`/admin/events/${ev.event_id}`)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => nav(`/admin/events/${ev.event_id}?action=quick-approve`)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 transition-colors"
                      >
                        Quick Approve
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
