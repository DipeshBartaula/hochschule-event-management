import React, { useState } from "react";
import EventList from "../components/EventList";
import EventChat from "../../chat/components/EventChat";
import eventService from "../api/eventService";
import Navbar from "../../../components/Navbar";

export default function EventsWithChat() {
  // pick user from ?user=1 / ?user=2 / ?user=3
  const search = new URLSearchParams(window.location.search);
  const userKey = search.get("user") || "1";

  const userConfigs = {
    "1": { id: 1, name: "User 1" },
    "2": { id: 2, name: "User 2" },
    "3": { id: 3, name: "User 3" },
  };

  const { id: userId, name: userName } = userConfigs[userKey];

  // events + categories
  const rawEvents = eventService.getEvents();
  const events = rawEvents.map((e) => {
    const cat = eventService
      .getCategories()
      .find((c) => c.eventCategoryId === e.eventCategoryId);
    return {
      ...e,
      eventCategoryName: cat ? cat.eventCategoryName : "Unknown",
    };
  });

  const [selectedEventId, setSelectedEventId] = useState(null);

  return (
    <>
      <Navbar />

      {/* Main layout */}
      <div className="flex min-h-[calc(100vh-56px)] flex-col bg-slate-50 md:flex-row">
        {/* Left: Events list */}
        <div
          className="w-30% border-b border-slate-200 bg-white p-4 flex flex-col md:border-b-0 md:border-r md:w-2/5 lg:w-1/4">
          <h1 className="mb-1 text-lg font-semibold text-slate-900">
            My Events – Group Chat
          </h1>
          <div className="h-1 w-12 rounded-full bg-emerald-500 mb-4" />

          <div className="max-h-[320px] space-y-3 overflow-y-auto md:max-h-none md:flex-1">
            <EventList
              events={events}
              onOpenChat={(eventId) => setSelectedEventId(eventId)}
            />
          </div>
        </div>

        {/* Right: Chat area */}
        <div className="w-full flex-1 p-3 md:w-3/5 md:p-4 md:w-3/5  lg:w-2/3 ">
          {selectedEventId ? (
            <div className="h-[60vh] md:h-[calc(100vh-96px)]">
              <EventChat
                eventId={selectedEventId}
                userId={userId}
                userName={userName}
              />
            </div>
          ) : (
            <div className="flex h-[40vh] md:h-full items-center justify-center text-slate-400 text-sm">
              Select an event to open the group chat.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
