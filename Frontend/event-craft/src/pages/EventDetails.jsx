import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import apiService from "../services/api";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import Sidebar from "../components/dashboard/Sidebar";
import {
  FaComments,
  FaStar,
  FaInfoCircle,
  FaBan,
  FaHome,
  FaList,
  FaSearch,
  FaSignInAlt,
  FaUserPlus,
} from "react-icons/fa";
import EventMap from "../components/EventMap";
import { useAuth } from "../context/AuthProvider";
import chatService from "../features/chat/api/chatService";
import { getSidebarItems } from "../config/sidebarConfig";
import JoinEventForm from "../components/dashboard/JoinEventForm";
import LoginPromptModal from "../components/dashboard/LoginPromptModal";
import { useEvents } from "../context/EventContext";
import Swal from "sweetalert2";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, joinedEvents } = useEvents();
  const { user } = useAuth();

  const [activities, setActivities] = useState([]);
  const [eventDetails, setEventDetails] = useState(null);

  const formatUtcHHmm = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const FILE_BASE =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
    "https://gdsd-project-group-3.onrender.com";

  const normalizeEvent = (raw) => {
    if (!raw) return null;
    const formatTime = (iso) => {
      if (!iso) return "";
      const d = new Date(iso);
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    };

    const banner = raw.event_banner || raw.eventThumbnail || "";
    const eventThumbnail = banner
      ? banner.startsWith("http")
        ? banner
        : `${FILE_BASE}/${banner}`
      : "";

    return {
      eventId: raw.event_id ?? raw.eventId,
      eventName: raw.title ?? raw.eventName,
      eventDescription: raw.description ?? raw.eventDescription ?? "",
      eventDate: raw.event_date ? String(raw.event_date).split("T")[0] : raw.eventDate,
      eventStartTime: formatTime(raw.event_start_time ?? raw.eventStartTime),
      eventEndTime: formatTime(raw.event_end_time ?? raw.eventEndTime),
      location: raw.location ?? raw.eventLocation ?? "",
      eventThumbnail,
      organizerName: raw?.User?.full_name ?? raw.organizerName ?? "Event Owner",
      owner_id: raw.owner_id ?? raw.ownerId,
      status: raw.status,
      disapprovalReason: raw.disapproval_reason ?? raw.disapprovalReason,
      specialArrangements: raw.special_arrangements ?? raw.specialArrangements ?? "None",
      petsAllowed: raw.pets_allowed ?? raw.petsAllowed,
      maxParticipants: raw.max_participants ?? raw.maxParticipants,
      coordinates:
        raw.latitude != null && raw.longitude != null
          ? [raw.latitude, raw.longitude]
          : raw.coordinates ?? null,
    };
  };

  useEffect(() => {
    const fromContext = events.find((e) => e.eventId === parseInt(id));
    setEventDetails(fromContext ? normalizeEvent(fromContext) : null);
  }, [events, id]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      // Owners/Admins should be able to open disapproved events too; fetch from API to avoid "not found"
      try {
        const shouldFetch = !eventDetails || user?.role === "EventOwner" || user?.role === "Admin";
        if (!shouldFetch) return;
        const raw = await apiService.getEvent(id);
        const normalized = normalizeEvent(raw);
        if (mounted) setEventDetails(normalized);
      } catch (e) {
        console.error("Failed to load event details", e);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.role]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiService.getEventActivities(id);
        const arr = Array.isArray(data) ? data : [];
        if (mounted) setActivities(arr);
      } catch (e) {
        console.error("Failed to load event activities", e);
        if (mounted) setActivities([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  // Check if user has already joined
  const isJoined = joinedEvents?.some((j) => j.eventId === parseInt(id));
  const isOwner = user && eventDetails && user.user_id === eventDetails.owner_id;

  const specialArrangements = eventDetails?.specialArrangements
    ? String(eventDetails.specialArrangements).split(",").map((arr) => arr.trim())
    : [];

  const [activeView, setActiveView] = useState("event-details");
  const [chatLoading, setChatLoading] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const sidebarItems = getSidebarItems(user);

  const handleSidebarNavigation = (viewId) => {

    const item = sidebarItems.find((i) => i.id === viewId);
    if (item?.path) {
      navigate(item.path);
      return;
    }

    if (!user) {
      navigate("/");
      return;
    }

    const userRole = user.role;

    switch (userRole) {
      case "Admin":
        navigate("/admin-dashboard", { state: { activeView: viewId } });
        break;

      case "EventOwner":
        navigate("/organizer-dashboard", { state: { activeView: viewId } });
        break;

      case "Participant":
        navigate("/user-dashboard", { state: { activeView: viewId } });
        break;

      default:
        navigate("/");
        break;
    }
  };

  const handleChatWithOwner = async () => {
    if (!user) {
      Swal.fire({
        title: "Login Required",
        text: "Please login to chat with the event owner",
        icon: "info",
        confirmButtonColor: "#000000",
      }).then(() => {
        navigate("/login");
      });
      return;
    }

    // block chatting with yourself
    if (user.role === "EventOwner") {
      Swal.fire({
        icon: "info",
        title: "You cannot chat with yourself",
        text: "Please open the chat from Chats/Messages.",
        confirmButtonColor: "#008000", // green
        confirmButtonText: "OK",
        background: "#ffffff",
        color: "#000000",
      });
      return;
    }

    const userId = user.user_id;

    if (!userId) {
      console.error("User ID not found. User object:", user);
      Swal.fire({
        title: "User Error",
        text: "User information is incomplete. Please login again.",
        icon: "error",
        confirmButtonColor: "#000000",
      }).then(() => {
        navigate("/login");
      });
      return;
    }

    try {
      setChatLoading(true);

      const senderId = parseInt(userId);
      const eventId = parseInt(id);


      if (isNaN(senderId) || isNaN(eventId)) {
        throw new Error("Invalid user or event ID");
      }

      const chatGroup = await chatService.startPrivateChatWithOwner({
        senderId: senderId,
        eventId: eventId,
      });

            console.log('Chat group created successfully:', chatGroup);


            navigate('/user-dashboard', {
                state: {
                    activeView: 'private-chat',
                    targetChatId: chatGroup.chat_group_id,
                    chatData: {
                        chatGroupId: chatGroup.chat_group_id,
                        chatType: 'private',
                        recipientName: eventDetails?.organizerName || 'Event Owner',
                        eventName: eventDetails?.eventName,
                    }
                },
                replace: true
            });
        } catch (error) {
            console.error('Failed to start chat:', error);
            Swal.fire({
                title: 'Chat Error',
                text: error.message || 'Failed to start chat. Please try again.',
                icon: 'error',
                confirmButtonColor: '#000000'
            });
        } finally {
            setChatLoading(false);
        }
    };

  if (!eventDetails) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Event not found
          </h2>
          <button
            onClick={() => navigate("/")}
            className="text-green-600 cursor-pointer hover:text-green-700 underline"
          >
            Go back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white font-sans text-gray-900">
      <Sidebar
        activeView={activeView}
        setActiveView={handleSidebarNavigation}
        menuItems={sidebarItems}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} />

        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
            <div className="flex flex-col md:flex-row gap-8 mb-8">
              <div className="md:w-1/2">
                <div className="rounded-[2rem] overflow-hidden h-80 w-full shadow-sm">
                  <img
                    src={eventDetails.eventThumbnail}
                    alt={eventDetails.eventName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="md:w-1/2 relative pt-2">
                {user && !isOwner && (
                  <div className="absolute top-0 right-0">
                    <button
                      onClick={handleChatWithOwner}
                      disabled={chatLoading}
                      className={`transition-all cursor-pointer duration-200 ${
                        chatLoading
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:opacity-70 cursor-pointer"
                      }`}
                      aria-label="Chat with event owner"
                      title="Chat with event owner"
                    >
                      {chatLoading ? (
                        <div className="animate-spin h-7 w-7 border-2 border-black border-t-transparent rounded-full"></div>
                      ) : (
                        <FaComments size={28} className="text-black" />
                      )}
                    </button>
                  </div>
                )}

                <h2 className="text-4xl font-light text-gray-900 mb-2">
                  {eventDetails.eventName}
                </h2>
                <div className="mb-4">
                  <span className="text-lg text-gray-600">Organizer: </span>
                  <span className="text-lg text-gray-900 underline cursor-pointer hover:text-gray-700">
                    {eventDetails.organizerName ?? "Event Owner"}
                  </span>
                </div>

                {isOwner && eventDetails.status === "Disapproved" && eventDetails.disapprovalReason && (
                  <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="text-xs font-semibold uppercase text-red-700">
                      Disapproved by admin
                    </div>
                    <div className="mt-1 text-sm text-red-800 whitespace-pre-wrap">
                      {eventDetails.disapprovalReason}
                    </div>
                  </div>
                )}

                <div className="flex gap-1 mb-6 text-black">
                  {[...Array(4)].map((_, i) => (
                    <FaStar key={i} size={18} />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm text-gray-700 mb-8">
                  <div>
                    <div className="mb-3">
                      <p className="font-medium text-gray-900 mb-1">Date:</p>
                      <p>{eventDetails.eventDate}</p>
                    </div>
                    <div className="mb-3">
                      <p className="font-medium text-gray-900 mb-1">Time:</p>
                      <p>
                        {eventDetails.eventStartTime} – {eventDetails.eventEndTime}
                      </p>
                    </div>
                    <div className="flex flex-col mb-3">
                      <div className="flex gap-2 items-start">
                        <FaInfoCircle className="mt-1 text-gray-400" />
                        <p className="font-medium text-gray-900 mb-1">
                          Max Participants
                        </p>
                        <span>{eventDetails.maxParticipants}</span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <p className="font-medium text-gray-900 mb-1">
                        Location:
                      </p>
                      <p>{eventDetails.location}</p>
                    </div>
                    <div className="mb-3">
                      <p className="font-medium text-gray-900 mb-1">Pets Allowed:</p>
                      <p>{eventDetails.petsAllowed ? "Yes" : "No"}</p>
                    </div>
                  </div>
                  <div className="my-2 flex flex-wrap gap-2 items-start">
                    <p className="font-medium text-gray-900 mb-1">
                      Special Arrangements
                    </p>
                    {specialArrangements.map((item) => (
                      <span
                        key={item}
                        className="inline-block px-3 py-1 bg-gray-100 text-xs font-semibold rounded-full text-gray-600 hover:bg-gray-200 hover:text-blue-500 transition-colors"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {user && !isOwner && <button
                  onClick={() => {
                    if (isJoined) return;

                    if (!user) {
                      setShowLoginPrompt(true);
                      return;
                    }
                    if (user.role === "EventOwner") {
                      Swal.fire({
                        icon: "info",
                        title: "You are the organizer",
                        text: "Event owners cannot join their own event as participants.",
                        confirmButtonColor: "#008000",
                        confirmButtonText: "OK",
                        background: "#ffffff",
                        color: "#000000",
                      });
                      return;
                    }
                    setShowJoinModal(true);
                  }}
                  disabled={isJoined}
                  className={`w-full md:w-auto px-10 py-3 cursor-pointer border border-black font-medium rounded-sm transition-colors text-sm ${
                    isJoined
                      ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
                      : "text-black bg-white hover:bg-gray-50"
                  }`}
                >
                  {isJoined ? "Already Joined" : "Join Event"}
                </button>}
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
              <div className="md:w-1/2 border border-gray-200 p-6 rounded-lg">
                <h3 className="text-lg font-normal mb-4 text-gray-800">
                  Description:
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {eventDetails.eventDescription}
                </p>
              </div>

              <div className="md:w-1/2">
                <div className="w-full h-full min-h-[250px] bg-gray-100 rounded-lg overflow-hidden relative z-0">
                  <EventMap
                    lat={eventDetails.coordinates ? eventDetails.coordinates[0] : 50.552}
                    lng={eventDetails.coordinates ? eventDetails.coordinates[1] : 9.675}
                    locationName={eventDetails.location}
                  />
                </div>
              </div>
            </div>

            {/* Agenda / Activities */}
            <div className="mt-8 border border-gray-200 p-6 rounded-lg">
              <h3 className="text-lg font-normal mb-4 text-gray-800">
                Event Activities
              </h3>
              {activities.length === 0 ? (
                <p className="text-sm text-gray-500">No activities found.</p>
              ) : (
                <div className="space-y-3">
                  {activities.map((a) => (
                    <div
                      key={a.activity_id}
                      className="p-4 rounded-xl bg-gray-50 border border-gray-200"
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
          </div>
        </div>
      </main>

      {}
      {showJoinModal && (
        <JoinEventForm onClose={() => setShowJoinModal(false)} event={event} />
      )}

      {}
      {showLoginPrompt && (
        <LoginPromptModal onClose={() => setShowLoginPrompt(false)} />
      )}
    </div>
  );
};

export default EventDetails;
