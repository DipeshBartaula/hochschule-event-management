import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaExclamationTriangle, FaClock, FaCheckCircle, FaTimesCircle, FaCog, FaUsers } from "react-icons/fa";
import { fetchEventsWithRequestedChanges } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import EventCard from "../components/admin/EventCard";
import Pagination from "../components/admin/Pagination";

export default function AdminChangesRequested() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const nav = useNavigate();

  const pageSize = 10;

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchEventsWithRequestedChanges();
        console.log("changes requested events data:", data);
        if (!mounted) return;
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load events with requested changes");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => (mounted = false);
  }, []);

  // Pagination logic
  const totalPages = Math.ceil(events.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedEvents = events.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold">Events with Requested Changes</h1>
              <div className="text-sm text-slate-500">
                {events.length} total event{events.length !== 1 ? 's' : ''}
              </div>
            </div>

            {loading && <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="events with requested changes" />
            </div>}

            {!loading && events.length === 0 && (
              <div className="text-gray-500">No events with requested changes found.</div>
            )}

            {!loading && events.length > 0 && (
              <>
                <div className="grid gap-4">
                  {paginatedEvents.map((ev) => (
                    <EventCard
                      key={ev.event_id}
                      event={ev}
                      onPrimaryAction={(id) => nav(`/admin/events/${id}`)}
                      primaryActionLabel="Review Changes"
                      statusBadge={{ label: "CHANGES REQUESTED", color: "bg-orange-50 text-orange-700" }}
                      borderColor="bg-orange-500"
                      showFeedback={true}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  pageSize={pageSize}
                  totalItems={events.length}
                />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
