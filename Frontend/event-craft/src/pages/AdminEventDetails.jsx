import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaClock, FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaCog, FaUsers, FaTachometerAlt } from "react-icons/fa";

import {
  Calendar, Clock, MapPin, Users, DollarSign, User,
  CheckCircle, XCircle, AlertTriangle, ArrowLeft, MoreHorizontal,
  Menu
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import MapEmbed from "../components/MapEmbed";
import RejectionForm from "../components/RejectionForm";
import { useAuth } from "../context/AuthProvider";
// API
import {
  fetchEventById,
  approveEvent,
  rejectEvent,
  requestChanges,
  fetchEventActivities,
} from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import { formatEventDate, formatEventTime } from "../utils/dateUtils";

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

export default function AdminEventDetails() {
  const { user } = useAuth();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();

  const [event, setEvent] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);

  // Check if we're in view-only mode (no admin actions)
  const mode = searchParams.get("mode");
  const isViewOnly = mode === "view";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchEventById(id);
        if (mounted) setEvent(data || null);
        const acts = await fetchEventActivities(id);
        if (mounted) setActivities(Array.isArray(acts) ? acts : []);
      } catch (e) {
        console.error(e);
        toast.error("Could not load event");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, [id]);

  useEffect(() => {
    if (!searchParams || isViewOnly) return;
    const action = searchParams.get("action");
    if (action === "quick-approve" && event) {
      (async () => {
        try {
          await approveEvent(event.event_id);
          toast.success("Event approved");
          nav("/admin/pending-events");
        } catch (e) {
          toast.error("Approve failed");
        }
      })();
    }
  }, [searchParams, event, nav, isViewOnly]);

  const handleApprove = async () => {
    try {
      await approveEvent(event.event_id);
      toast.success("Event approved");
      nav("/admin/pending-events");
    } catch (e) {
      console.error(e);
      toast.error("Approve failed");
    }
  };

  const handleRejectSubmit = async (reason) => {
    try {
      await rejectEvent(event.event_id, { reason });
      toast.success("Event rejected");
      nav("/admin/pending-events");
    } catch (e) {
      console.error(e);
      toast.error("Reject failed");
    }
  };
  const handleRequestChanges = async (reason) => {
    try {
      await requestChanges(event.event_id, { reason });
      toast.success("Requested changes sent");
      nav("/admin/pending-events");
    } catch (e) {
      console.error(e);
      toast.error("Request failed");
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "approved": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "rejected": return "bg-red-100 text-red-700 border-red-200";
      case "pending": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const ownerChange = event?.owner_change_fields;
  const changedFields = Array.isArray(ownerChange)
    ? ownerChange
    : (ownerChange && Array.isArray(ownerChange.fields) ? ownerChange.fields : []);
  const changedDiffs = !Array.isArray(ownerChange) && ownerChange?.diffs ? ownerChange.diffs : {};
  const rawActivityChanges = !Array.isArray(ownerChange) && Array.isArray(ownerChange?.activityChanges)
    ? ownerChange.activityChanges
    : [];
  // Deduplicate legacy duplicates by keeping the latest entry per (type, activityId)
  const activityChanges = Object.values(
    rawActivityChanges.reduce((acc, c) => {
      const key = `${c?.type || "update"}:${c?.activityId}`;
      acc[key] = c;
      return acc;
    }, {}),
  );
  const changedActivityIds = new Set(
    activityChanges.map((c) => c?.activityId).filter((x) => x !== undefined && x !== null),
  );

  const changed = new Set(changedFields);
  const highlightIfChanged = (key) =>
    changed.has(key) ? "ring-2 ring-amber-400 bg-amber-50/60" : "";

  const formatValue = (v) => {
    if (v === null) return "null";
    if (v === undefined) return "—";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") return String(v);
    if (typeof v === "string") return v.length > 180 ? `${v.slice(0, 180)}…` : v;
    try {
      return JSON.stringify(v);
    } catch {
      return String(v);
    }
  };

  const formatUtcHHmm = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center py-12 text-gray-500">
        <Spinner size="lg" state="event details" />
      </div>
    </div>
  );

  if (!event) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-gray-500">Event not found</div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900 relative">

      <Sidebar
        activeView={"pending-events"}
        setActiveView={() => { }}
        menuItems={[
          { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
        {/* Mobile Header Bar for Sidebar Toggle */}
        {/* <div className="lg:hidden bg-white p-4 border-b border-gray-200 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600 cursor-pointer hover:text-emerald-600">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-gray-700">Admin Dashboard</span>
          <div className="w-6"></div> 
        </div> */}

        {/* Desktop Header (Usually hidden on mobile if DashboardHeader contains nav, 
            but kept here assuming it handles user profile) */}
        {/* <div className="hidden lg:block"> */}
        <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
        {/* </div> */}

        <div className="flex-1 overflow-y-auto bg-gray-50/50 p-4 lg:p-10">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* --- Top Navigation & Header --- */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <button
                  onClick={() => nav(-1)}
                  className="flex items-center cursor-pointer text-sm text-gray-500 hover:text-emerald-600 mb-3 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back to List
                </button>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <h1 className={`text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight leading-tight px-2 py-1 rounded-lg ${highlightIfChanged("eventTitle")}`}>
                    {event.eventName}
                  </h1>
                  <span className={`w-fit px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(event.status)}`}>
                    {event.status}
                  </span>
                </div>
                {Array.isArray(event.owner_change_fields) && event.owner_change_fields.length === 0 && (
                  <div className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs font-semibold uppercase text-slate-700">
                      Organizer resubmitted with no changes
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      No changes has been made by event owner compared to the last submission.
                    </div>
                  </div>
                )}
                {changedFields.length > 0 && (
                  <div className="mt-3 w-full rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <div className="text-xs font-semibold uppercase text-amber-700">
                      Updated by organizer
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {changedFields.map((field) => (
                        <span
                          key={field}
                          className="rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-semibold text-amber-700 shadow-sm"
                        >
                          {FIELD_LABELS[field] || field}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {changedFields.length > 0 && changedDiffs && Object.keys(changedDiffs).length > 0 && (
                  <div className="mt-4 w-full rounded-2xl border border-amber-200 bg-white p-4">
                    <div className="text-xs font-semibold uppercase text-amber-700">
                      Changed fields (previous → new)
                    </div>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-gray-500">
                            <th className="py-2 pr-4">Field</th>
                            <th className="py-2 pr-4">Previous</th>
                            <th className="py-2">New</th>
                          </tr>
                        </thead>
                        <tbody>
                          {changedFields.map((field) => {
                            const d = changedDiffs?.[field];
                            if (!d) return null;
                            return (
                              <tr key={`diff-${field}`} className="border-t border-gray-100 align-top">
                                <td className="py-2 pr-4 font-semibold text-gray-900">
                                  {FIELD_LABELS[field] || field}
                                </td>
                                <td className="py-2 pr-4 text-gray-700 whitespace-pre-wrap">
                                  {formatValue(d.previous)}
                                </td>
                                <td className="py-2 text-gray-700 whitespace-pre-wrap">
                                  {formatValue(d.current)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activityChanges.length > 0 && (
                  <div className="mt-4 w-full rounded-2xl border border-amber-200 bg-white p-4">
                    <div className="text-xs font-semibold uppercase text-amber-700">
                      Activity changes (previous → new)
                    </div>
                    <div className="mt-3 space-y-2">
                      {activityChanges.map((c, idx) => (
                        <div key={`ac-${idx}`} className="rounded-xl border border-gray-100 bg-gray-50 p-3 text-sm">
                          <div className="font-semibold text-gray-900">
                            {String(c.type || "change").toUpperCase()} • Activity #{c.activityId}
                          </div>
                          {c.diffs ? (
                            <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2">
                              {Object.entries(c.diffs).map(([k, v]) => (
                                <React.Fragment key={`${idx}-${k}`}>
                                  <div className="text-gray-500 font-medium">{k}</div>
                                  <div className="text-gray-700 whitespace-pre-wrap">{formatValue(v?.previous)}</div>
                                  <div className="text-gray-700 whitespace-pre-wrap">{formatValue(v?.current)}</div>
                                </React.Fragment>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-2 text-gray-600">
                              {c.previous ? `Previous: ${formatValue(c.previous)}` : ""}
                              {c.current ? ` New: ${formatValue(c.current)}` : ""}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Primary Actions - Only show if not in view-only mode */}
              {!isViewOnly && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    onClick={() => setShowRequestForm(!showRequestForm)}
                    className="justify-center cursor-pointer flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg shadow-sm hover:bg-gray-50 font-medium transition-all"
                  >
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    {showRequestForm ? "Cancel Request" : "Request Changes"}
                  </button>

                  <button
                    onClick={() => setShowRejectForm(!showRejectForm)}
                    className="justify-center cursor-pointer flex items-center gap-2 px-4 py-2.5 bg-white border border-red-200 text-red-700 rounded-lg shadow-sm hover:bg-red-50 font-medium transition-all"
                  >
                    <XCircle className="w-4 h-4" />
                    {showRejectForm ? "Cancel Reject" : "Reject"}
                  </button>

                  <button
                    onClick={handleApprove}
                    className="justify-center cursor-pointer flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 text-white rounded-lg shadow-md hover:shadow-lg hover:scale-[1.02] transition-all font-medium"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve Event
                  </button>
                </div>
              )}
            </div>

            {/* --- Conditional Action Forms (Action Panel) - Only show if not in view-only mode --- */}
            {!isViewOnly && (showRejectForm || showRequestForm) && (
              <div className="bg-white border-l-4 border-emerald-500 rounded-r-xl shadow-lg p-4 sm:p-6 animate-in slide-in-from-top-4 fade-in duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {showRejectForm ? "Reject Event" : "Request Changes"}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {showRejectForm
                        ? "Please provide a reason for rejection. This will be sent to the organizer."
                        : "Describe what needs to be changed before this event can be approved."}
                    </p>
                  </div>
                </div>

                <div className="max-w-2xl">
                  {showRejectForm && (
                    <RejectionForm
                      initialMessage=""
                      onCancel={() => setShowRejectForm(false)}
                      submitLabel="Confirm Rejection"
                      onSubmit={handleRejectSubmit}
                    />
                  )}
                  {showRequestForm && (
                    <RejectionForm
                      initialMessage=""
                      onCancel={() => setShowRequestForm(false)}
                      submitLabel="Send Change Request"
                      onSubmit={handleRequestChanges}
                    />
                  )}
                </div>
              </div>
            )}

            {/* --- Main Grid Layout --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 pb-10">

              {/* Left Column: Media & Description (2/3 width) */}
              <div className="lg:col-span-2 space-y-6">

                {/* Hero Image */}
                <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={event.eventThumbnail || event.event_banner}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* About Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MoreHorizontal className="w-5 h-5 text-emerald-500" />
                    About Event
                  </h3>
                  <div className={`prose prose-emerald prose-sm sm:prose-base text-gray-600 leading-relaxed max-w-none break-words p-3 rounded-xl ${highlightIfChanged("eventDescription")}`}>
                    {event.description}
                  </div>
                </div>

                {/* Activities / Agenda */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-emerald-500" />
                    Event Activities
                  </h3>
                  {activities.length === 0 ? (
                    <div className="text-sm text-gray-500">No activities found.</div>
                  ) : (
                    <div className="space-y-3">
                      {activities.map((a) => (
                        <div
                          key={a.activity_id}
                          className={`rounded-xl border border-gray-200 bg-gray-50 p-4 ${changedActivityIds.has(a.activity_id) ? "ring-2 ring-amber-400 bg-amber-50/60" : ""}`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-gray-900 break-words">
                                {a.title}
                              </div>
                              <div className="mt-1 text-sm text-gray-600">
                                <span className="font-medium">Start:</span> {formatUtcHHmm(a.start_time)}{" "}
                                <span className="mx-2">•</span>
                                <span className="font-medium">End:</span> {formatUtcHHmm(a.end_time)}
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 shrink-0">
                              ID: {a.activity_id}
                            </div>
                          </div>

                          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="text-sm text-gray-700">
                              <div className="text-xs font-semibold uppercase text-gray-500">Speaker</div>
                              <div className="mt-1">{a.speaker || "—"}</div>
                            </div>
                            <div className="text-sm text-gray-700">
                              <div className="text-xs font-semibold uppercase text-gray-500">Description</div>
                              <div className="mt-1 whitespace-pre-wrap break-words">{a.description || "—"}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Map Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50/50">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-500" /> Location
                    </h3>
                    <span className="text-sm text-gray-500 truncate max-w-full">{event.location}</span>
                  </div>
                  <div className="h-48 sm:h-64 w-full relative z-0">
                    <MapEmbed
                      lat={event?.latitude}
                      lng={event?.longitude}
                      height="100%"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Metadata Sidebar (1/3 width) */}
              <div className="space-y-6">

                {/* Event Details Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Logistics</h3>

                  <div className="space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm text-gray-500 font-medium">Date</div>
                        <div className="text-gray-900 font-semibold truncate">
                          {formatEventDate(event.event_date)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm text-gray-500 font-medium">Time</div>
                        <div className="text-gray-900 font-semibold truncate">
                          {formatUtcHHmm(event.event_start_time)} – {formatUtcHHmm(event.event_end_time)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm text-gray-500 font-medium">Price</div>
                        <div className="text-gray-900 font-semibold truncate">
                          {event.price ? `$${parseFloat(event.price).toFixed(2)}` : 'Free'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm text-gray-500 font-medium">Max Participants</div>
                        <div className="text-gray-900 font-semibold truncate">
                          {event.max_participants || 'Unlimited'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Details Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Additional Information</h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Event Type</span>
                      <span className="font-medium text-gray-900">{event.event_type}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Pets Allowed</span>
                      <span className={`font-medium ${event.pets_allowed ? 'text-emerald-600' : 'text-red-600'}`}>
                        {event.pets_allowed ? 'Yes' : 'No'}
                      </span>
                    </div>

                    {event.special_arrangements && (
                      <div className="pt-3 border-t border-gray-100">
                        <div className="text-sm text-gray-500 font-medium mb-2">Special Arrangements</div>
                        <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                          {event.special_arrangements}
                        </div>
                      </div>
                    )}

                    <div className="pt-3 border-t border-gray-100">
                      <div className="text-sm text-gray-500 font-medium mb-2">Created</div>
                      <div className="text-sm text-gray-900">
                        {new Date(event.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Card - Using Participation count if available */}
                {event.Participation && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Participation Stats</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          {Array.isArray(event.Participation) ? event.Participation.length : 0}
                        </div>
                        <div className="text-xs text-gray-500 mt-1 font-medium">Registered</div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                        <div className="text-2xl font-bold text-gray-900">{event.max_participants || '∞'}</div>
                        <div className="text-xs text-gray-500 mt-1 font-medium">Capacity</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Organizer Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Organizer</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                      {event.User.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 truncate">{event.User.full_name}</div>
                      <button
                        onClick={() => nav(`/admin/users/${event.owner_id}/profile`)}
                        className="text-xs text-emerald-600 hover:text-emerald-800 cursor-pointer transition-colors hover:underline"
                      >
                        View Profile
                      </button>
                    </div>
                    <User className="w-5 h-5 text-gray-300 shrink-0" />
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}