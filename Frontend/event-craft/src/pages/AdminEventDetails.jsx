import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaClock, FaCheckCircle, FaTimesCircle, FaComments, FaExclamationTriangle, FaCog, FaUsers, FaTachometerAlt, FaEdit, FaTrash, FaPlus } from "react-icons/fa";

import {
  Calendar, Clock, MapPin, Users, DollarSign, User,
  CheckCircle, XCircle, AlertTriangle, ArrowLeft, MoreHorizontal,
  Menu
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import MapEmbed from "../components/MapEmbed";
import RejectionForm from "../components/RejectionForm";
import EventActivities from "../components/EventActivities";
import { useAuth } from "../context/AuthProvider";
// API
import {
  fetchEventById,
  approveEvent,
  rejectEvent,
  requestChanges,
} from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import { formatEventDate, formatEventTime } from "../utils/dateUtils";

export default function AdminEventDetails() {
  const { user } = useAuth();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();

  const [event, setEvent] = useState(null);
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

  // Map frontend field names to backend field names
  const fieldNameMap = {
    'title': 'eventTitle',
    'description': 'eventDescription',
    'event_date': 'eventDate',
    'event_start_time': 'eventStartTime',
    'event_end_time': 'eventEndTime',
    'location': 'eventLocation',
    'locationDetails': 'locationDetails',
    'event_banner': 'eventBanner',
    'category_id': 'eventCategory',
    'price': 'price',
    'max_participants': 'maxParticipants',
    'special_arrangements': 'specialArrangements',
  };

  // Helper function to check if a value is null/undefined/empty
  const isEmpty = (value) => {
    return value === null || value === undefined || value === '' || 
           (typeof value === 'string' && value.trim() === '');
  };

  // Helper function to get field change type: 'deleted', 'added', 'edited', or null
  const getFieldChangeType = (fieldName) => {
    if (!event || event.status?.toLowerCase() !== 'pending') return null;
    const diffs = event.owner_change_fields?.diffs;
    if (!diffs || typeof diffs !== 'object') return null;
    
    // Map the frontend field name to backend field name
    const backendFieldName = fieldNameMap[fieldName] || fieldName;
    const diff = diffs[backendFieldName];
    
    if (!diff) return null;
    
    const { previous, current } = diff;
    const prevEmpty = isEmpty(previous);
    const currEmpty = isEmpty(current);
    
    if (!prevEmpty && currEmpty) {
      return 'deleted';
    } else if (prevEmpty && !currEmpty) {
      return 'added';
    } else if (!prevEmpty && !currEmpty && previous !== current) {
      return 'edited';
    }
    
    return null;
  };

  // Helper function to check if a field was changed (any type)
  const isFieldChanged = (fieldName) => {
    return getFieldChangeType(fieldName) !== null;
  };

  // Helper function to get highlight classes for changed fields
  const getHighlightClasses = (fieldName) => {
    const changeType = getFieldChangeType(fieldName);
    if (!changeType) return "";
    
    switch (changeType) {
      case 'deleted':
        return "bg-red-50 border-2 border-red-300 rounded-lg px-3 py-2";
      case 'added':
        return "bg-green-50 border-2 border-green-300 rounded-lg px-3 py-2";
      case 'edited':
        return "bg-yellow-50 border-2 border-yellow-300 rounded-lg px-3 py-2";
      default:
        return "";
    }
  };

  // Helper function to get the icon for a changed field
  const getFieldChangeIcon = (fieldName) => {
    const changeType = getFieldChangeType(fieldName);
    if (!changeType) return null;
    
    switch (changeType) {
      case 'deleted':
        return <FaTrash className="inline ml-2 text-red-600 text-lg" title="This field was deleted" />;
      case 'added':
        return <FaPlus className="inline ml-2 text-green-600 text-lg" title="This field was added" />;
      case 'edited':
        return <FaEdit className="inline ml-2 text-yellow-600 text-lg" title="This field was changed" />;
      default:
        return null;
    }
  };

  // Helper function to get the icon for a changed field (small size)
  const getFieldChangeIconSmall = (fieldName) => {
    const changeType = getFieldChangeType(fieldName);
    if (!changeType) return null;
    
    switch (changeType) {
      case 'deleted':
        return <FaTrash className="inline ml-2 text-red-600 text-sm" title="This field was deleted" />;
      case 'added':
        return <FaPlus className="inline ml-2 text-green-600 text-sm" title="This field was added" />;
      case 'edited':
        return <FaEdit className="inline ml-2 text-yellow-600 text-sm" title="This field was changed" />;
      default:
        return null;
    }
  };

  // Get counts of different field change types
  const getFieldChangeCounts = () => {
    if (!event || event.status?.toLowerCase() !== 'pending') {
      return { deleted: 0, added: 0, edited: 0, total: 0 };
    }
    
    const diffs = event.owner_change_fields?.diffs;
    if (!diffs || typeof diffs !== 'object') {
      return { deleted: 0, added: 0, edited: 0, total: 0 };
    }
    
    let deleted = 0, added = 0, edited = 0;
    
    Object.keys(diffs).forEach((backendFieldName) => {
      const diff = diffs[backendFieldName];
      if (!diff) return;
      
      const { previous, current } = diff;
      const prevEmpty = isEmpty(previous);
      const currEmpty = isEmpty(current);
      
      if (!prevEmpty && currEmpty) {
        deleted++;
      } else if (prevEmpty && !currEmpty) {
        added++;
      } else if (!prevEmpty && !currEmpty && previous !== current) {
        edited++;
      }
    });
    
    return { deleted, added, edited, total: deleted + added + edited };
  };

  const fieldChangeCounts = getFieldChangeCounts();
  const activityChangesCount = event?.owner_change_fields?.activityChanges?.length || 0;
  const changedFieldsCount = fieldChangeCounts.total + activityChangesCount;

  // Debug logging
  useEffect(() => {
    if (event?.owner_change_fields) {
      console.log(`Event ${event.event_id} has changed fields:`, event.owner_change_fields);
    }
  }, [event]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "approved": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "rejected": 
      case "disapproved": return "bg-red-100 text-red-700 border-red-200";
      case "pending": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "ongoing": return "bg-blue-100 text-blue-700 border-blue-200";
      case "ended": return "bg-gray-100 text-gray-700 border-gray-200";
      case "cancelled": return "bg-slate-100 text-slate-700 border-slate-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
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
        // activeView={"pending-events"}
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
                  <div className="flex items-center gap-2">
                    <h1 className={`text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight leading-tight ${getHighlightClasses('title')}`}>
                      {event.title}
                      {getFieldChangeIcon('title')}
                    </h1>
                  </div>
                  <span className={`w-fit px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(event.status)}`}>
                    {event.status}
                  </span>
                </div>
                {/* Changed Fields Indicator - Only show for pending events */}
                {event.status?.toLowerCase() === 'pending' && changedFieldsCount > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {fieldChangeCounts.deleted > 0 && (
                      <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2 inline-flex items-center gap-2">
                        <FaTrash />
                        <span>{fieldChangeCounts.deleted} deleted</span>
                      </div>
                    )}
                    {fieldChangeCounts.added > 0 && (
                      <div className="text-xs text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2 inline-flex items-center gap-2">
                        <FaPlus />
                        <span>{fieldChangeCounts.added} added</span>
                      </div>
                    )}
                    {fieldChangeCounts.edited > 0 && (
                      <div className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-3 py-2 inline-flex items-center gap-2">
                        <FaEdit />
                        <span>{fieldChangeCounts.edited} edited</span>
                      </div>
                    )}
                    {activityChangesCount > 0 && (
                      <div className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-3 py-2 inline-flex items-center gap-2">
                        <FaEdit />
                        <span>{activityChangesCount} activit{activityChangesCount !== 1 ? 'ies' : 'y'} changed</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Primary Actions - Only show if not in view-only mode */}
              {!isViewOnly && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowRequestForm(!showRequestForm)}
                    className="cursor-pointer flex items-center justify-center w-10 h-10 bg-white border border-gray-300 text-gray-700 rounded-full shadow-sm hover:bg-yellow-50 hover:border-yellow-400 hover:text-yellow-700 transition-all"
                    title="Request Changes"
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setShowRejectForm(!showRejectForm)}
                    className="cursor-pointer flex items-center justify-center w-10 h-10 bg-white border border-red-200 text-red-700 rounded-full shadow-sm hover:bg-red-50 hover:border-red-400 transition-all"
                    title="Reject Event"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleApprove}
                    className="cursor-pointer flex items-center justify-center w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all"
                    title="Approve Event"
                  >
                    <CheckCircle className="w-4 h-4" />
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
                  <div className={`prose prose-emerald prose-sm sm:prose-base text-gray-600 leading-relaxed max-w-none break-words ${getHighlightClasses('description')}`}>
                    {event.description}
                    {getFieldChangeIconSmall('description')}
                  </div>
                </div>

                {/* Map Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="w-5 h-5 text-emerald-500" />
                      <h3 className="font-semibold text-gray-900">Location</h3>
                    </div>
                    <div className={`${getHighlightClasses('location')}`}>
                      <p className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                        {event.location}
                        {getFieldChangeIconSmall('location')}
                      </p>
                      {(event.locationDetails || getFieldChangeType('locationDetails') === 'deleted') && (
                        <div className={`flex items-center gap-1.5 p-2 rounded-lg border ${
                          getFieldChangeType('locationDetails') === 'deleted' 
                            ? 'bg-red-50 border-red-200' 
                            : 'bg-emerald-50 border-emerald-100/50'
                        }`}>
                          <div className={`w-1 h-8 rounded-full shrink-0 ${
                            getFieldChangeType('locationDetails') === 'deleted' 
                              ? 'bg-red-300/50' 
                              : 'bg-emerald-300/50'
                          }`}></div>
                          <p className={`text-sm font-medium leading-snug ${
                            getFieldChangeType('locationDetails') === 'deleted' 
                              ? 'text-red-800 line-through' 
                              : 'text-emerald-800'
                          }`}>
                            {event.locationDetails || '(deleted)'}
                            {getFieldChangeIconSmall('locationDetails')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="h-48 sm:h-64 w-full relative z-0">
                    <MapEmbed
                      lat={event?.latitude}
                      lng={event?.longitude}
                      height="100%"
                    />
                  </div>
                </div>

                {/* Event Activities Schedule */}
                <EventActivities 
                  eventId={event?.event_id || event?.eventId || id}
                  activityChanges={event?.owner_change_fields?.activityChanges || null}
                  showHighlights={event?.status?.toLowerCase() === 'pending' && event?.owner_change_fields?.activityChanges?.length > 0}
                />
              </div>

              {/* Right Column: Metadata Sidebar (1/3 width) */}
              <div className="space-y-6">

                {/* Event Details Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Logistics</h3>

                  <div className="space-y-5">
                    <div className={`flex items-start gap-4 ${getHighlightClasses('event_date')}`}>
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-500 font-medium">Date</div>
                        <div className="text-gray-900 font-semibold truncate flex items-center gap-2">
                          {formatEventDate(event.event_date)}
                          {getFieldChangeIconSmall('event_date')}
                        </div>
                      </div>
                    </div>

                    <div className={`flex items-start gap-4 ${getHighlightClasses('event_start_time')}`}>
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-500 font-medium">Time</div>
                        <div className="text-gray-900 font-semibold flex items-center gap-2">
                          {formatEventTime(event.event_start_time)} - {formatEventTime(event.event_end_time)}
                          {getFieldChangeIconSmall('event_start_time')}
                        </div>
                      </div>
                    </div>

                    <div className={`flex items-start gap-4 ${getHighlightClasses('price')}`}>
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-500 font-medium">Price</div>
                        <div className="text-gray-900 font-semibold truncate flex items-center gap-2">
                          {event.price ? `$${parseFloat(event.price).toFixed(2)}` : 'Free'}
                          {getFieldChangeIconSmall('price')}
                        </div>
                      </div>
                    </div>

                    <div className={`flex items-start gap-4 ${getHighlightClasses('max_participants')}`}>
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-gray-500 font-medium">Max Participants</div>
                        <div className="text-gray-900 font-semibold truncate flex items-center gap-2">
                          {event.max_participants || 'Unlimited'}
                          {getFieldChangeIconSmall('max_participants')}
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

                    {(event.special_arrangements || getFieldChangeType('special_arrangements') === 'deleted') && (
                      <div className={`pt-3 border-t border-gray-100 ${getHighlightClasses('special_arrangements')}`}>
                        <div className="text-sm text-gray-500 font-medium mb-2 flex items-center gap-2">
                          Special Arrangements
                          {getFieldChangeIconSmall('special_arrangements')}
                        </div>
                        <div className={`text-sm p-3 rounded-lg ${
                          getFieldChangeType('special_arrangements') === 'deleted' 
                            ? 'text-red-800 bg-red-50 line-through' 
                            : 'text-gray-900 bg-gray-50'
                        }`}>
                          {event.special_arrangements || '(deleted)'}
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