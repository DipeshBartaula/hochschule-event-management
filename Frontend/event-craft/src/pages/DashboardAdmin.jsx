import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { 
  FaClock, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaUsers, 
  FaCalendarAlt,
  FaExclamationTriangle,
  FaBars
} from "react-icons/fa";
import { fetchPendingEvents, fetchEventsByStatus, fetchEventsWithRequestedChanges, testAdminAPI } from "../lib/api";

export default function DashboardAdmin() {
  const { user } = useAuth();
  const [pendingEvents, setPendingEvents] = useState([]);
  const [changesRequestedEvents, setChangesRequestedEvents] = useState([]);
  const [approvedEvents, setApprovedEvents] = useState([]);
  const [rejectedEvents, setRejectedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { id: "pending-events", label: "Pending Events", icon: <FaClock />, path: "/admin/pending-events" },
    { id: "changes-requested", label: "Changes Requested", icon: <FaExclamationTriangle />, path: "/admin/changes-requested" },
    { id: "approved", label: "Approved", icon: <FaCheckCircle />, path: "/admin/approved-events" },
    { id: "rejected", label: "Rejected", icon: <FaTimesCircle />, path: "/admin/rejected-events" },
    { id: "users", label: "Users List", icon: <FaUsers />, path: "/admin/users" },
  ];

  useEffect(() => {
    let mounted = true;
    
    const loadEvents = async () => {
      try {
        setLoading(true);
        
        // First, test the API connectivity
        console.log("=== API CONNECTIVITY TEST ===");
        const testResult = await testAdminAPI();
        console.log("API Test Result:", testResult);
        
        // Fetch all pending events first to debug
        console.log("=== FETCHING PENDING EVENTS ===");
        const pending = await fetchPendingEvents();
        console.log("Raw pending events from API:", pending);
        console.log("User role:", user?.role);
        
        // Filter for events that need admin review (null disapproval_reason)
        const eventsForReview = Array.isArray(pending) ? 
          pending.filter(event => event.disapproval_reason === null || event.disapproval_reason === undefined) : 
          [];
        console.log("Filtered events for review:", eventsForReview);
        
        if (mounted) setPendingEvents(eventsForReview.slice(0, 4));

        // Fetch events with requested changes
        try {
          const changesRequested = await fetchEventsWithRequestedChanges();
          console.log("Changes requested events:", changesRequested);
          if (mounted) setChangesRequestedEvents(Array.isArray(changesRequested) ? changesRequested.slice(0, 4) : []);
        } catch (e) {
          console.error("Changes requested events fetch failed:", e);
          if (mounted) setChangesRequestedEvents([]);
        }

        // Fetch approved events
        try {
          const approved = await fetchEventsByStatus("Approved");
          console.log("Approved events:", approved);
          if (mounted) setApprovedEvents(Array.isArray(approved) ? approved.slice(0, 4) : []);
        } catch (e) {
          console.error("Approved events fetch failed:", e);
          if (mounted) setApprovedEvents([]);
        }

        // Fetch rejected events (using Disapproved status as per API)
        try {
          const rejected = await fetchEventsByStatus("Disapproved");
          console.log("Rejected events:", rejected);
          if (mounted) setRejectedEvents(Array.isArray(rejected) ? rejected.slice(0, 4) : []);
        } catch (e) {
          console.error("Rejected events fetch failed:", e);
          if (mounted) setRejectedEvents([]);
        }

      } catch (error) {
        console.error("Error loading events:", error);
        toast.error("Failed to load events");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadEvents();
    return () => (mounted = false);
  }, []);

  const handleEventClick = (eventId, type = 'view') => {
    if (type === 'pending') {
      navigate(`/admin/events/${eventId}`);
    } else {
      navigate(`/admin/events/${eventId}/view`);
    }
  };

  const formatEventDateTime = (event) => {
    const date = new Date(event.event_date);
    const time = new Date(event.event_time);
    
    const dateStr = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    
    const timeStr = time.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    
    return `Date/Time: ${dateStr}, ${timeStr}`;
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 p-2 bg-white rounded-md shadow-md border border-gray-200"
      >
        <FaBars size={20} />
      </button>

      {/* Sidebar */}
      <Sidebar
        activeView="dashboard"
        setActiveView={() => {}}
        menuItems={menuItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} />
        
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-semibold mb-8">Admin Dashboard</h1>

            {loading && (
              <div className="text-gray-500 text-center py-8">Loading dashboard...</div>
            )}

            {!loading && (
              <div className="space-y-8">
                {/* Events Pending for Approval Section */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Events Pending for Approval</h2>
                    <button
                      onClick={() => navigate("/admin/pending-events")}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View All
                    </button>
                  </div>
                  
                  {pendingEvents.length === 0 ? (
                    <div className="text-gray-500 text-center py-8">No pending events</div>
                  ) : (
                    <div className="space-y-3">
                      {pendingEvents.map((event) => (
                        <div
                          key={event.event_id}
                          className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => handleEventClick(event.event_id, 'pending')}
                        >
                          <div className="absolute left-0 top-0 h-full w-1 bg-blue-500" />
                          <div className="ml-1 px-4 py-3 flex items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <div className="font-semibold text-slate-900">{event.title}</div>
                                <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                                  PENDING
                                </span>
                              </div>
                              <div className="text-xs text-slate-500">
                                {formatEventDateTime(event)}
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEventClick(event.event_id, 'pending');
                              }}
                              className="inline-flex items-center justify-center rounded-full bg-blue-500 px-3 py-1 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
                            >
                              Review
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Changes Requested Events Section */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                      <FaExclamationTriangle className="text-orange-500" />
                      Changes Requested
                    </h2>
                    <button
                      onClick={() => navigate("/admin/changes-requested")}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View All
                    </button>
                  </div>
                  
                  {changesRequestedEvents.length === 0 ? (
                    <div className="text-gray-500 text-center py-8">No events with requested changes</div>
                  ) : (
                    <div className="space-y-3">
                      {changesRequestedEvents.map((event) => (
                        <div
                          key={event.event_id}
                          className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => handleEventClick(event.event_id, 'pending')}
                        >
                          <div className="absolute left-0 top-0 h-full w-1 bg-orange-500" />
                          <div className="ml-1 px-4 py-3">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="font-semibold text-slate-900">{event.title}</div>
                              <span className="inline-flex items-center rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-orange-700">
                                CHANGES REQUESTED
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mb-2">
                              {formatEventDateTime(event)}
                            </div>
                            {event.disapproval_reason && (
                              <div className="text-xs text-orange-700 mb-2 p-2 bg-orange-50 rounded-md">
                                <strong>Feedback:</strong> {event.disapproval_reason.substring(0, 100)}
                                {event.disapproval_reason.length > 100 && '...'}
                              </div>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEventClick(event.event_id, 'pending');
                              }}
                              className="inline-flex items-center justify-center rounded-full bg-orange-500 px-3 py-1 text-xs font-medium text-white hover:bg-orange-600 transition-colors"
                            >
                              Review Changes
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Approved and Rejected Events Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Approved Events */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold">Approved Events</h2>
                      <button
                        onClick={() => navigate("/admin/approved-events")}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View All
                      </button>
                    </div>
                    
                    {approvedEvents.length === 0 ? (
                      <div className="text-gray-500 text-center py-8">No approved events</div>
                    ) : (
                      <div className="space-y-3">
                        {approvedEvents.map((event) => (
                          <div
                            key={event.event_id}
                            className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                            onClick={() => handleEventClick(event.event_id, 'approved')}
                          >
                            <div className="absolute left-0 top-0 h-full w-1 bg-emerald-500" />
                            <div className="ml-1 px-3 py-3 flex flex-col gap-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-semibold text-slate-900 text-sm">
                                  {event.title}
                                </div>
                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                  APPROVED
                                </span>
                              </div>
                              <div className="text-xs text-slate-500">
                                {formatEventDateTime(event)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Rejected Events */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold">Rejected Events</h2>
                      <button
                        onClick={() => navigate("/admin/rejected-events")}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View All
                      </button>
                    </div>
                    
                    {rejectedEvents.length === 0 ? (
                      <div className="text-gray-500 text-center py-8">No rejected events</div>
                    ) : (
                      <div className="space-y-3">
                        {rejectedEvents.map((event) => (
                          <div
                            key={event.event_id}
                            className="relative overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                            onClick={() => handleEventClick(event.event_id, 'rejected')}
                          >
                            <div className="absolute left-0 top-0 h-full w-1 bg-red-500" />
                            <div className="ml-1 px-3 py-3 flex flex-col gap-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-semibold text-slate-900 text-sm">
                                  {event.title}
                                </div>
                                <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-700">
                                  REJECTED
                                </span>
                              </div>
                              <div className="text-xs text-slate-500">
                                {formatEventDateTime(event)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
