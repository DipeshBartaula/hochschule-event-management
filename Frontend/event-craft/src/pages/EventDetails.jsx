import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import apiService from "../services/api";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/Navbar";
import {
  FaComments,
  FaStar,
  FaInfoCircle,
  FaBan,
  FaHome,
  FaList,
  FaSearch,
  FaMapMarkerAlt,
  FaSignInAlt,
  FaUserPlus,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import EventMap from "../components/EventMap";
import EventActivities from "../components/EventActivities";
import { useAuth } from "../context/AuthProvider";
import chatService from "../features/chat/api/chatService";
import { getSidebarItems } from "../config/sidebarConfig";
import JoinEventForm from "../components/dashboard/JoinEventForm";
import LoginPromptModal from "../components/dashboard/LoginPromptModal";
import { useEvents } from "../context/EventContext";
import Swal from "sweetalert2";
import { resolveImageUrl } from "../utils/imageUtils";
import { useReviews } from "../context/ReviewContext";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, joinedEvents, deleteEvent } = useEvents();
  const { user } = useAuth();
  const { reviews, avgRating, loading: reviewsLoading, loadReviews } = useReviews();
  // Local state for event data
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user has already joined
  const isJoined = joinedEvents?.some((j) => j.eventId === parseInt(id));
  const isOwner = user && event && user.user_id === event.owner_id;

  //  const allReviews = JSON.parse(localStorage.getItem("eventReviews")) || {};
  // const reviews = allReviews[id] || [];

  const specialArrangements = event?.specialArrangements
    ? event.specialArrangements.split(",").map((arr) => arr.trim())
    : [];

  const [activeView, setActiveView] = useState("event-details");
  const [chatLoading, setChatLoading] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // const avgRating =
  // reviews.length > 0
  //   ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
  //   : null;

  // Fetch event data on mount or when ID changes
  React.useEffect(() => {
    const loadEvent = async () => {
      setLoading(true);
      try {
        // First try to get from context
        const contextEvent = events.find((e) => e.eventId === parseInt(id));

        if (contextEvent) {
          setEvent(contextEvent);
          setLoading(false);
          return;
        }

        // If not in context, fetch from API
        const eventData = await apiService.getEventById(parseInt(id));

        if (eventData) {
          setEvent(eventData);
        } else {
          setEvent(null);
        }
      } catch (error) {
        console.error('Failed to load event:', error);
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id, events]);


  const sidebarItems = getSidebarItems(user);

  useEffect(() => {
    loadReviews(id);
  }, [id]);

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

    if (isOwner) {
      navigate('/organizer-dashboard', { state: { activeView: 'inbox', targetEventId: event.eventId } });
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
            recipientName: event.organizerName || 'Event Owner',
            eventName: event.eventName,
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

  const handleEditEvent = () => {
    navigate('/organizer-dashboard', {
      state: {
        activeView: 'create-event',
        editingEvent: event
      }
    });
  };

  const handleDeleteEvent = () => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#000000',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteEvent(event.eventId);
          Swal.fire({
            title: 'Deleted!',
            text: 'Your event has been deleted.',
            icon: 'success',
            confirmButtonColor: '#000000'
          }).then(() => {
            navigate('/organizer-dashboard');
          });
        } catch (error) {
          console.error("Delete failed", error);
          Swal.fire({
            title: 'Error!',
            text: 'Failed to delete event. Please try again.',
            icon: 'error',
            confirmButtonColor: '#000000'
          });
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center p-8 bg-white rounded-3xl shadow-xl">
          <FaBan className="mx-auto text-4xl text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Event not found
          </h2>
          <button
            onClick={() => navigate("/")}
            className="text-emerald-600 font-bold hover:text-emerald-700 transition-colors"
          >
            Go back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white font-sans text-gray-900">
      {user && (
        <Sidebar
          activeView={activeView}
          setActiveView={handleSidebarNavigation}
          menuItems={sidebarItems}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-gray-50/50">
        {user ? (
          <DashboardHeader user={user} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
        ) : (
          <Navbar showBrand={true} />
        )}

        <div className="flex-1 overflow-y-auto w-full p-4 md:p-8">
          <div className="max-w-6xl mx-auto space-y-8">

            {/* Main Content Card */}
            <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden">
              <div className="flex flex-col md:flex-row">
                {/* Image Section */}
                <div className="md:w-1/2 h-64 md:h-auto relative group">
                  <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                  <img
                    src={resolveImageUrl(event.eventThumbnail)}
                    alt={event.eventName}
                    className="w-full h-full object-cover relative z-10 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-20 md:hidden" />
                </div>

                {/* Details Section */}
                <div className="md:w-1/2 p-6 md:p-12 relative">
                  {/* Action Buttons */}
                  {user && (
                    <div className="flex justify-end gap-2 mb-4 md:absolute md:top-8 md:right-8 md:mb-0 z-30">
                      {/* Edit/Delete for Owner - Hide only if event is ended */}
                      {isOwner && event.status?.toLowerCase() !== 'ended' && (
                        <>
                          <button
                            onClick={handleEditEvent}
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all active:scale-95"
                            title="Edit Event"
                          >
                            <FaEdit size={20} />
                          </button>
                          <button
                            onClick={handleDeleteEvent}
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all active:scale-95"
                            title="Delete Event"
                          >
                            <FaTrash size={20} />
                          </button>
                        </>
                      )}

                      {/* Chat Button */}
                      <button
                        onClick={handleChatWithOwner}
                        disabled={chatLoading}
                        className={`w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-lg text-emerald-600 hover:bg-emerald-50 transition-all active:scale-95 ${chatLoading ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                        title={isOwner ? "Go to Inbox" : "Chat with organizer"}
                      >
                        {chatLoading ? (
                          <div className="animate-spin h-5 w-5 border-2 border-emerald-600 border-t-transparent rounded-full" />
                        ) : (
                          <FaComments size={20} />
                        )}
                      </button>
                    </div>
                  )}

                  <div className="mb-6">
                    {/* Disapproval Reason Alert */}
                    {(isOwner || user?.role === 'Admin') && event.disapprovalReason && (
                      <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                        <div className="bg-red-100 text-red-600 rounded-full p-2 shrink-0 mt-0.5">
                          <FaInfoCircle size={16} />
                        </div>
                        <div>
                          <h4 className="text-red-800 font-bold text-sm uppercase tracking-wide mb-1">
                            Changes Requested / Disapproved
                          </h4>
                          <p className="text-red-700 text-sm leading-relaxed">
                            {event.disapprovalReason}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider rounded-full">
                        {event.category || 'Event'}
                      </span>
                      {event.status && (
                        (isOwner || user?.role === 'Admin') ? (
                          // Admin/EventOwner: Show all statuses
                          <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${event.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                              event.status === 'Ongoing' ? 'bg-blue-50 text-blue-700' :
                                event.status === 'Ended' ? 'bg-gray-50 text-gray-700' :
                                  event.status === 'Pending' ? 'bg-yellow-50 text-yellow-700' :
                                    event.status === 'Disapproved' ? 'bg-red-50 text-red-700' :
                                      'bg-gray-50 text-gray-700'
                            }`}>
                            {event.status === 'Ongoing' ? 'Currently Happening' : event.status}
                          </span>
                        ) : (
                          // User/Guest: Only show "Ongoing" or "Upcoming" (for Approved)
                          (event.status === 'Ongoing' || event.status === 'Approved') && (
                            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${event.status === 'Ongoing' ? 'bg-blue-50 text-blue-700' :
                                'bg-emerald-50 text-emerald-700' // For Approved shown as Upcoming
                              }`}>
                              {event.status === 'Ongoing' ? 'Currently Happening' : 'Upcoming'}
                            </span>
                          )
                        )
                      )}
                      <div className="flex items-center gap-2 ">
                        {avgRating ? (
                          <>
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={i < Math.round(avgRating) ? "text-yellow-400" : "text-gray-300"}
                              />
                            ))}
                            <span className="text-sm text-gray-600">
                              {avgRating} ({reviews.length} reviews)
                            </span>
                          </>
                        ) : (
                          <span className="text-sm text-gray-400">No ratings yet</span>
                        )}
                      </div>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
                      {event.eventName}
                    </h1>

                    <div className="flex items-center gap-2 text-gray-500 font-medium">
                      <span>Organized by</span>
                      <span className="text-gray-900 font-bold underline decoration-emerald-200 decoration-2 underline-offset-4 cursor-pointer hover:decoration-emerald-400 transition-all">
                        {event.organizerName ?? "Event Owner"}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                    {/* Date */}
                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm shrink-0">
                        <FaList />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Date</p>
                        <p className="font-bold text-gray-900">{event.eventDate}</p>
                      </div>
                    </div>

                    {/* Time */}
                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm shrink-0">
                        <FaSignInAlt />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Time</p>
                        <p className="font-bold text-gray-900">{event.eventStartTime} – {event.eventEndTime}</p>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-md transition-all sm:col-span-2">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm shrink-0">
                        <FaHome />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Location</p>
                        <p className="font-bold text-gray-900">{event.location}</p>
                        {event.locationDetails && (
                          <div className="flex items-center gap-1.5 mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-100/50">
                            <div className="w-1 h-8 rounded-full bg-emerald-300/50 shrink-0"></div>
                            <p className="text-sm font-medium text-emerald-800 leading-snug">
                              {event.locationDetails}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {specialArrangements.length > 0 && (
                    <div className="mb-8">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Amenities</p>
                      <div className="flex flex-wrap gap-2">
                        {specialArrangements.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center px-4 py-2 rounded-xl bg-gray-100 text-sm font-semibold text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {!user ? (
                    <button
                      onClick={() => navigate('/login')}
                      disabled={event?.status === 'Ongoing' || event?.status === 'Ended'}
                      className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${event?.status === 'Ongoing' || event?.status === 'Ended'
                          ? "bg-gray-100 text-gray-400 shadow-none cursor-not-allowed"
                          : "bg-emerald-600 text-white shadow-emerald-200 hover:bg-emerald-700"
                        }`}
                    >
                      {event?.status === 'Ongoing' ? (
                        <>Event is Currently Happening</>
                      ) : event?.status === 'Ended' ? (
                        <>Event Has Ended</>
                      ) : (
                        <><FaSignInAlt size={20} /> Login to Join Event</>
                      )}
                    </button>
                  ) : user && !isOwner && user.role !== 'EventOwner' && (
                    <button
                      onClick={() => {
                        if (isJoined || event?.status === 'Ongoing' || event?.status === 'Ended') return;
                        if (user.role === "EventOwner") {
                          Swal.fire({
                            icon: "info",
                            title: "Organizer Account",
                            text: "Please switch to a participant account to join events.",
                            confirmButtonColor: "#059669",
                          });
                          return;
                        }
                        setShowJoinModal(true);
                      }}
                      disabled={isJoined || event?.status === 'Ongoing' || event?.status === 'Ended'}
                      className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 ${isJoined || event?.status === 'Ongoing' || event?.status === 'Ended'
                          ? "bg-gray-100 text-gray-400 shadow-none cursor-not-allowed"
                          : "bg-emerald-600 text-white shadow-emerald-200 hover:bg-emerald-700"
                        }`}
                    >
                      {isJoined ? (
                        <>
                          <FaBan size={18} /> Already Joined
                        </>
                      ) : event?.status === 'Ongoing' ? (
                        <>
                          <FaBan size={18} /> Event is Currently Happening
                        </>
                      ) : event?.status === 'Ended' ? (
                        <>
                          <FaBan size={18} /> Event Has Ended
                        </>
                      ) : (
                        <>
                          <FaUserPlus size={20} /> Join Event
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Description & Map Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Description Card */}
              <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] min-h-[300px] h-full">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <FaInfoCircle size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">About Event</h3>
                </div>
                <div className="prose prose-lg text-gray-600 leading-relaxed">
                  {event.eventDescription}
                </div>
              </div>

              {/* Map Card */}
              <div className="bg-white rounded-[2rem] p-2 shadow-[0_10px_30px_rgba(0,0,0,0.05)] min-h-[500px] h-[500px] lg:h-auto overflow-hidden">
                <div className="w-full h-full rounded-[1.5rem] overflow-hidden relative">
                  <EventMap
                    lat={event.coordinates ? event.coordinates[0] : 50.552}
                    lng={event.coordinates ? event.coordinates[1] : 9.675}
                    locationName={event.location}
                  />
                  {/* Map Overlay Button */}
                  <a
                    href={`https://maps.google.com/?q=${event.location}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-4 right-4 bg-white/90 backdrop-blur shadow-lg px-4 py-2 rounded-xl text-sm font-bold text-gray-800 hover:bg-emerald-500 hover:text-white transition-all flex items-center gap-2"
                  >
                    <FaMapMarkerAlt /> Open in Maps
                  </a>
                </div>
              </div>
            </div>
            {/* Reviews Section */}
            <div className="mt-12">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  Reviews
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm font-bold rounded-full">
                    {reviews.length}
                  </span>
                </h3>
              </div>

              <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                {reviewsLoading ? (
                  // Loading Skeleton
                  <div className="space-y-6">
                    {[1, 2].map((i) => (
                      <div key={i} className="animate-pulse flex gap-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full shrink-0"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  // Empty State
                  <div className="text-center py-12 px-4 rounded-3xl bg-gray-50 border-2 border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 text-emerald-200">
                      <FaComments size={32} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900 mb-1">No reviews yet</h4>
                    <p className="text-gray-500">
                      Be the first to share your experience with this event!
                    </p>
                  </div>
                ) : (
                  // Reviews List
                  <div className="grid gap-6">
                    {reviews.map((r) => (
                      <div
                        key={r.reviewId}
                        className="group p-6 rounded-2xl bg-gray-50 hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100"
                      >
                        <div className="flex items-start gap-4">
                          {/* User Avatar / Initials */}
                          <div className="w-12 h-12 rounded-full bg-white text-emerald-600 shadow-sm flex items-center justify-center font-bold text-lg border border-emerald-100 shrink-0">
                            {r.userName ? r.userName.charAt(0).toUpperCase() : "U"}
                          </div>

                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                              <h5 className="font-bold text-gray-900 text-lg">
                                {r.userName || "Anonymous User"}
                              </h5>

                              {/* Star Rating Display */}
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <FaStar
                                    key={i}
                                    size={14}
                                    className={
                                      i < (r.rating || 0)
                                        ? "text-yellow-400"
                                        : "text-gray-300"
                                    }
                                  />
                                ))}
                                {r.createdAt && (
                                  <span className="text-xs text-gray-400 ml-2 border-l pl-2 border-gray-300">
                                    {new Date(r.createdAt).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-gray-600 leading-relaxed">
                              {r.comment}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Event Activities Schedule - Visible to all users including guests */}
            {id && !isNaN(parseInt(id)) && (
              <EventActivities eventId={parseInt(id)} />
            )}

          </div>
        </div>
      </main>

      {showJoinModal && (
        <JoinEventForm onClose={() => setShowJoinModal(false)} event={event} />
      )}

      {showLoginPrompt && (
        <LoginPromptModal onClose={() => setShowLoginPrompt(false)} />
      )}
    </div>
  );
};

export default EventDetails;
