import React, { useState } from "react";
import { useEvents } from "../../context/EventContext";
import TicketModal from "./TicketModal";
import Spinner from "./Spinner";

const MyEventsList = ({ userId, onOpenEventChat, searchTerm = '' }) => {
  const { events, joinedEvents, isLoadingJoinedEvents } = useEvents();
  const [filter, setFilter] = React.useState("Upcoming");
  const [selectedTicketEvent, setSelectedTicketEvent] = useState(null);
  const pastEvents = [
    {
      id: 999,
      eventId: 999,
      eventName: "Past Photography Workshop",
      organizerName: "Mr. Camera",
      location: "City Art Center",
      eventDate: "2023-09-15",
      eventThumbnail:
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "Completed",
    },
  ];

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


  const displayedEvents =
    filter === "Upcoming" ? filteredBySearch(joinedWithDetails) : filteredBySearch(pastEvents);
  const getStatusColor = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-800";
      case "Waitlist":
        return "bg-yellow-100 text-yellow-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      case "Completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };
  const handleOpenChat = (event) => {
    if (onOpenEventChat) {
      onOpenEventChat(event);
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
              <option value="Upcoming">Upcoming</option>
              <option value="Past">Past</option>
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
                className="border border-gray-300 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 hover:shadow-md transition-shadow"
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
                <button
                  className="px-6 py-2 cursor-pointer border border-emerald-600 text-emerald-600 font-medium rounded-lg hover:bg-emerald-50 transition-colors whitespace-nowrap mr-2"
                  onClick={() => setSelectedTicketEvent(event)}
                >
                  View Ticket
                </button>
                <button
                  className="px-6 py-2 cursor-pointer border border-gray-400 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                  onClick={() => handleOpenChat(event)}
                >
                  Click here for group chat
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      {selectedTicketEvent && (
          <TicketModal
            event={selectedTicketEvent}
            onClose={() => setSelectedTicketEvent(null)}
            user={{ full_name: "Valued Attendee" }}
          />
        )
      }
    </>
  );
};
export default MyEventsList;
