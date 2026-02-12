import React, { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEvents } from "../../context/EventContext";
import TicketModal from "./TicketModal";
import Spinner from "./Spinner";
import Swal from "sweetalert2";
import { FaCalendarAlt, FaMapMarkerAlt, FaUser, FaTicketAlt, FaComments, FaFilter, FaCheckCircle } from "react-icons/fa";
import ReviewModal from "../ReviewModal";
import { FaStar } from "react-icons/fa";
import { getEventReviews } from "../../lib/api";

const MyEventsList = ({ userId, onOpenEventChat }) => {
  const { events, joinedEvents, isLoadingJoinedEvents, fetchJoinedEvents } = useEvents();
  const [filter, setFilter] = useState("All");
  const [localSearchTerm, setLocalSearchTerm] = useState("");
  const [selectedTicketEvent, setSelectedTicketEvent] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Refresh joined events when component mounts or when navigating to this page
  useEffect(() => {
    const currentTab = searchParams.get('tab');
    // Refresh when we're on the my-events tab (component is visible)
    if (currentTab === 'my-events' && fetchJoinedEvents) {
      fetchJoinedEvents();
    }
  }, [searchParams, fetchJoinedEvents]);
  const [reviewEvent, setReviewEvent] = useState(null);
  const [reviewedEvents, setReviewedEvents] = useState(new Set()); // Set of eventIds that user has reviewed
  const [loadingReviews, setLoadingReviews] = useState(false);
  const hasLoadedReviews = useRef(false);
  const lastAttendedEventIds = useRef('');

  const filteredBySearch = (list) => {
    if (!localSearchTerm) return list || [];
    return (list || []).filter(e =>
      e.eventName.toLowerCase().includes(localSearchTerm.toLowerCase()) ||
      (e.location && e.location.toLowerCase().includes(localSearchTerm.toLowerCase()))
    );
  };

  const formatDateYMD = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toISOString().slice(0, 10);
  };

  // Memoize joinedWithDetails to prevent infinite loops
  const joinedWithDetails = useMemo(() => {
    return (joinedEvents || []).map((j) => {
      const full = events.find((e) => e.eventId === j.eventId);
      return {
        ...j,
        location: full?.location || full?.eventLocation || j.location,
        eventDate: full?.eventDate || full?.event_date || j.eventDate,
        organizerName: full?.organizerName,
        eventStatus: j.eventStatus || full?.status,
        reviewsDisabledAt: j.reviewsDisabledAt || full?.reviewsDisabledAt,
      };
    });
  }, [joinedEvents, events]);

  const displayedEvents = useMemo(() => {
    let list = joinedWithDetails;
    if (filter && filter !== "All" && filter !== "all") {
      list = list.filter(e => (e.status || "").toLowerCase() === filter.toLowerCase());
    }
    return filteredBySearch(list);
  }, [joinedWithDetails, filter, localSearchTerm]);

  // Get attended event IDs as a stable dependency
  const attendedEventIds = useMemo(() => {
    return joinedWithDetails
      .filter(e => e.status === "Attended")
      .map(e => e.eventId)
      .sort((a, b) => a - b); // Sort for stable comparison
  }, [joinedWithDetails]);

  // Load reviews for all attended events to check if user has reviewed
  useEffect(() => {
    const loadUserReviews = async () => {
      if (!userId || attendedEventIds.length === 0) return;

      // Create a stable key from the event IDs
      const currentEventIdsKey = attendedEventIds.join(',');
      
      // Only load if the event IDs have changed
      if (lastAttendedEventIds.current === currentEventIdsKey && hasLoadedReviews.current) {
        return;
      }

      lastAttendedEventIds.current = currentEventIdsKey;
      setLoadingReviews(true);
      const reviewedSet = new Set();
      
      try {
        // Check reviews for each attended event
        await Promise.all(
          attendedEventIds.map(async (eventId) => {
            try {
              const reviewData = await getEventReviews(eventId);
              // Check if current user has reviewed this event
              const hasReviewed = reviewData.reviews?.some(
                (review) => review.userId === userId
              );
              if (hasReviewed) {
                reviewedSet.add(eventId);
              }
            } catch (error) {
              console.error(`Failed to load reviews for event ${eventId}:`, error);
            }
          })
        );
        
        setReviewedEvents(reviewedSet);
        hasLoadedReviews.current = true;
      } catch (error) {
        console.error("Failed to load user reviews:", error);
      } finally {
        setLoadingReviews(false);
      }
    };

    loadUserReviews();
  }, [attendedEventIds, userId]);

  const getStatusColor = (status) => {
    switch (status) {
      case "Registered":
        return "bg-emerald-100 text-emerald-800 border border-emerald-200";
      case "Attended":
        return "bg-blue-100 text-blue-800 border border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  const handleOpenChat = (event) => {
    const chatGroupId = event.chat_group_id || event.chatGroupId;

    if (chatGroupId) {
      if (onOpenEventChat) {
        onOpenEventChat({
          chatGroupId: chatGroupId,
          eventName: event.eventName,
          eventId: event.eventId
        });
      }
    } else {
      console.error('No chat group ID found for this event');
      Swal.fire({
        title: 'Open Chat Failed',
        text: `Chat group not available for this event`,
        icon: 'error',
        confirmButtonColor: '#000000'
      })
    }
  };

  return (
    <>
      <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-4 sm:p-8 min-h-[500px] overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">My Events</h2>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-auto">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search events..."
                value={localSearchTerm}
                onChange={(e) => setLocalSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all sm:w-64"
              />
            </div>

            <div className="relative group w-full sm:w-auto">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <FaFilter />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full sm:w-auto appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-2.5 pl-10 pr-10 rounded-xl leading-tight focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer font-medium hover:bg-white hover:shadow-sm"
              >
                <option value="All">All Status</option>
                <option value="Registered">Registered</option>
                <option value="Attended">Attended</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {isLoadingJoinedEvents ? (
            <div className="flex justify-center items-center py-20 text-emerald-600">
              <Spinner size="lg" state="your events" />
            </div>
          ) : displayedEvents.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
              <p className="text-lg text-gray-500 font-medium">No {filter.toLowerCase() !== 'all' ? filter.toLowerCase() : ''} events found</p>
              <p className="text-sm text-gray-400 mt-1">Join some events to see them here!</p>
            </div>
          ) : (
            displayedEvents.map((event) => (
              <div
                key={event.id || event.eventId}
                className="group bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer border border-transparent hover:border-emerald-100 overflow-hidden"
                onClick={() => navigate(`/event/${event.eventId}`)}
              >
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 lg:gap-6">

                  {/* Event Info */}
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-lg sm:text-xl text-gray-900 group-hover:text-emerald-700 transition-colors break-words">
                        {event.eventName}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,0.8fr)] gap-y-2 gap-x-8 text-sm text-gray-500">
                      <div className="flex items-center gap-2 min-w-0">
                        <FaUser className="text-gray-400 shrink-0" />
                        <span className="truncate">{event.organizerName || "Mr. Organizer"}</span>
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <FaMapMarkerAlt className="text-gray-400 shrink-0" />
                        <span className="truncate">{event.location || "Location TBD"}</span>
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <FaCalendarAlt className="text-gray-400 shrink-0" />
                        <span>{formatDateYMD(event.eventDate) || "Date TBD"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto mt-2 lg:mt-0">
                    {event.status === "Registered" && (
                      <button
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-2.5 cursor-pointer bg-emerald-50 text-emerald-700 font-bold rounded-xl hover:bg-emerald-100 hover:shadow-sm transition-all text-sm"
                        onClick={e => {
                          e.stopPropagation();
                          setSelectedTicketEvent(event);
                        }}
                      >
                        <FaTicketAlt /> Ticket
                      </button>
                    )}
                    {event.status === "Attended" && event.eventStatus === "Ended" && (
                      event.reviewsDisabledAt ? (
                        <button
                          disabled
                          className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-600 text-sm font-bold rounded-xl border border-gray-200 cursor-not-allowed opacity-75"
                        >
                          <FaCheckCircle className="text-gray-500" />
                          Reviews closed
                        </button>
                      ) : reviewedEvents.has(event.eventId) ? (
                        <button
                          disabled
                          className="flex items-center gap-2 px-5 py-2.5 bg-blue-50 text-blue-700 text-sm font-bold rounded-xl border border-blue-200 cursor-not-allowed"
                        >
                          <FaCheckCircle className="text-blue-500" />
                          You have reviewed this
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setReviewEvent(event);
                          }}
                          className="flex items-center gap-2 px-5 py-2.5 bg-yellow-50 text-yellow-700 text-sm font-bold rounded-xl border border-yellow-200 hover:bg-yellow-100 hover:border-yellow-300 hover:text-yellow-800 transition-all active:scale-95"
                        >
                          <FaStar className="text-yellow-500" />
                          Rate & Review
                        </button>
                      )
                    )}
                    <button
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-2.5 cursor-pointer bg-gray-50 text-gray-600 font-bold rounded-xl hover:bg-gray-100 hover:text-gray-900 transition-all text-sm"
                      onClick={e => {
                        e.stopPropagation();
                        handleOpenChat(event);
                      }}
                    >
                      <FaComments /> Group Chat
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          {reviewEvent && (
        <ReviewModal
          eventId={reviewEvent.eventId}
          user={{ user_id: userId }}
          onClose={() => {
            const eventId = reviewEvent.eventId;
            setReviewEvent(null);
            // After closing, check if review was successfully submitted
            // We'll refresh the review status by checking the API
            if (eventId && userId) {
              getEventReviews(eventId)
                .then((reviewData) => {
                  const hasReviewed = reviewData.reviews?.some(
                    (review) => review.userId === userId
                  );
                  if (hasReviewed) {
                    setReviewedEvents(prev => new Set([...prev, eventId]));
                  }
                })
                .catch((error) => {
                  console.error("Failed to refresh review status:", error);
                });
            }
          }}
        />
      )}
        </div>
      </div>
      {
        selectedTicketEvent && (
          <TicketModal qrString={selectedTicketEvent?.qr_code} eventDetails={selectedTicketEvent} onClose={() => setSelectedTicketEvent(null)} />
        )
      }
    </>
  );
};
export default MyEventsList;