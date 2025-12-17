import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { fetchAdminEventsPaged } from "../lib/api";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import { FaClock, FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaUsers, FaCog, FaTachometerAlt, FaComments } from "react-icons/fa";
import chatService from "../features/chat/api/chatService";
import Spinner from "../components/dashboard/Spinner";
import EventCard from "../components/admin/EventCard";
import Pagination from "../components/admin/Pagination";
import { ADMIN_PAGE_SIZE } from "../config/adminConfig";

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
  const [totalEvents, setTotalEvents] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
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
        activeView={"pending-events"}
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
              <h1 className="text-2xl font-semibold">Pending Events for Approval</h1>
              <div className="text-sm text-slate-500">
                {totalEvents} total event{totalEvents !== 1 ? 's' : ''}
              </div>
            </div>

            {loading && <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="your events pending for approval" />
            </div>}

            {!loading && events.length === 0 && (
              <div className="text-gray-500">No pending events found.</div>
            )}

            {!loading && events.length > 0 && (
              <>
                <div className="grid gap-4">
                  {events.map((ev) => (
                    <EventCard
                      key={ev.event_id}
                      event={ev}
                      onPrimaryAction={(id) => nav(`/admin/events/${id}`)}
                      onSecondaryAction={(id) => nav(`/admin/events/${id}?action=quick-approve`)}
                      onChatAction={(id) => handleChat(id)}
                      primaryActionLabel="Review"
                      secondaryActionLabel="Quick Approve"
                      statusBadge={{ label: "PENDING REVIEW", color: "bg-blue-50 text-blue-700" }}
                      borderColor="bg-blue-500"
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  pageSize={ADMIN_PAGE_SIZE}
                  totalItems={totalEvents}
                />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
