import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useEvents } from "../../context/EventContext";
import TicketModal from "./TicketModal";
import Spinner from "./Spinner";
import Swal from "sweetalert2";
import ReviewModal from "../ReviewModal";

const MyEventsList = ({ userId, onOpenEventChat, searchTerm = '' }) => {
  const { events, joinedEvents, isLoadingJoinedEvents } = useEvents();
  const [filter, setFilter] = useState("All");
  const [selectedTicketEvent, setSelectedTicketEvent] = useState(null);
  const navigate = useNavigate();
  const [reviewEvent, setReviewEvent] = useState(null);

  const filteredBySearch = (list) => {
    if (!searchTerm) return list || [];
    return (list || []).filter(e =>
      e.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.location && e.location.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const joinedWithDetails = (joinedEvents || []).map((j) => {
    const full = events.find((e) => e.eventId === j.eventId);
    console.log("Full data: ", full);
    console.log("Events: ", events)
    return {
      ...j,
      location: full?.location,
      eventDate: full?.eventDate,
      organizerName: full?.organizerName
    };
  });


  const displayedEvents = useMemo(() => {
    let list = joinedWithDetails;
    if (filter && filter !== "All" && filter !== "all") {
      list = list.filter(e => (e.status || "").toLowerCase() === filter.toLowerCase());
    }
    return filteredBySearch(list);
  }, [joinedWithDetails, filter, searchTerm]);

  const getStatusColor = (status) => {
    switch (status) {
      case "Registered":
        return "bg-green-100 text-green-800";
      case "Attended":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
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
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-h-[500px]">
        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
          <h2 className="text-2xl font-bold">My Events List</h2>
          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
            >
              <option value="All">All</option>
              <option value="Registered">Registered</option>
              <option value="Attended">Attended</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg
                className="fill-current h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {isLoadingJoinedEvents ? (
            <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="your events" />
            </div>
          ) : displayedEvents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No {filter.toLowerCase()} events found</p>
            </div>
          ) : (
            displayedEvents.map((event) => (
              <div
                key={event.id || event.eventId}
                className="border border-gray-300 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/event/${event.eventId}`)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg text-gray-900">
                      {event.eventName}
                    </h3>
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded-full ${getStatusColor(
                        event.status || "Confirmed"
                      )}`}
                    >
                      {event.status || "Confirmed"}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 mt-1 space-y-1">
                    <p>
                      <span className="font-medium">Organizer:</span>{" "}
                      {event.organizerName || "Mr. Organizer"}
                    </p>
                    <p>
                      <span className="font-medium">Location:</span>{" "}
                      {event.location}
                    </p>
                    <p>
                      <span className="font-medium">Date:</span> {event.eventDate}
                    </p>
                  </div>
                </div>

                {event.status === "Registered" && (
                  <button
                    className="px-6 py-2 cursor-pointer border border-emerald-600 text-emerald-600 font-medium rounded-lg hover:bg-emerald-50 transition-colors whitespace-nowrap mr-2"
                    onClick={e => {
                      e.stopPropagation();
                      setSelectedTicketEvent(event);
                    }}
                  >
                    View Ticket
                  </button>
                )}
                {event.status === "Attended" && (
                  <button
                    className="px-6 py-2 border border-yellow-500 text-yellow-600 rounded-lg hover:bg-yellow-50"
                    onClick={e => {
                      e.stopPropagation();
                      setReviewEvent(event);
                    }}
                  >
                    Add Review & Rating
                  </button>
                )}
                <button
                  className="px-6 py-2 cursor-pointer border border-gray-400 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                  onClick={e => {
                    e.stopPropagation();
                    handleOpenChat(event);
                  }}
                >
                  Click here for group chat
                </button>
              </div>
            ))
          )}
          {reviewEvent && (
        <ReviewModal
          eventId={reviewEvent.eventId}
          user={{ user_id: userId }}
          onClose={() => setReviewEvent(null)}
          onSaved={() => Swal.fire("Success", "Review added", "success")}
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