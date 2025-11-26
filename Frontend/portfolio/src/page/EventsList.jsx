import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import apiConfig from "../config/api";

const formatDateTime = (dateString) => {
  try {
    const date = new Date(dateString);
    const formattedDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${formattedDate}`;
  } catch (error) {
    return dateString;
  }
};

export default function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${apiConfig.API_BASE_URL}/events`);
        if (!response.ok) throw new Error("Failed to fetch events");

        const data = await response.json();
        setEvents(data);
      } catch (error) {
        console.error("Error fetching events:", error);
        // Mock data for demo
        setEvents([
          {
            id: 1,
            title: "Football Game",
            organizer: "Mr. Y",
            location: "xyz Park, Fulda",
            date: "09/11/2025",
            category: "Sports",
          },
          {
            id: 2,
            title: "Football Game",
            organizer: "Mr. Y",
            location: "xyz Park, Fulda",
            date: "15/11/2025",
            category: "Sports",
          },
          {
            id: 3,
            title: "Football Game",
            organizer: "Mr. Y",
            location: "xyz Park, Fulda",
            date: "20/11/2025",
            category: "Sports",
          },
          {
            id: 4,
            title: "Football Game",
            organizer: "Mr. Y",
            location: "xyz Park, Fulda",
            date: "22/11/2025",
            category: "Sports",
          },
          {
            id: 5,
            title: "Football Game",
            organizer: "Mr. Y",
            location: "xyz Park, Fulda",
            date: "25/11/2025",
            category: "Sports",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <div className="bg-gray-800 border-b border-gray-700 mb-10">
        <div className="mx-auto px-6 py-4 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-2">
            EventCraft
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto text-center">
        <Link
          to="/"
          className="inline-block px-6 py-2 bg-indigo-500 text-white font-semibold rounded-full shadow-md hover:bg-indigo-600 transition"
        >
          ← Back to Home
        </Link>
      </div>

      <div className="flex">
        <div className="flex-1 p-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            Events List
          </h1>

          <div className="flex gap-4 mb-8 flex-wrap">
            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2 border-2 border-gray-600 bg-gray-800 text-gray-100 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition">
                <span className="font-medium">Dummy Filter</span>
                <ChevronDown size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2 border-2 border-gray-600 bg-gray-800 text-gray-100 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition">
                <span className="font-medium">Dummy Filter</span>
                <ChevronDown size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2 border-2 border-gray-600 bg-gray-800 text-gray-100 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition">
                <span className="font-medium">Dummy Filter</span>
                <ChevronDown size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2 border-2 border-gray-600 bg-gray-800 text-gray-100 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition">
                <span className="font-medium">Dummy Filter</span>
                <ChevronDown size={18} className="text-gray-400" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-400">Loading events...</p>
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No events found</p>
              </div>
            ) : (
              events.map((event) => (
                <div
                  key={event.eventid}
                  className="bg-gray-800 border-2 border-gray-700 rounded-2xl p-6 hover:border-gray-600 hover:shadow-lg transition-all flex items-center justify-between"
                >
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white mb-2">
                      {event.name}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-300">
                      <div>
                        <p className="text-sm text-gray-400 font-medium">
                          Organizer
                        </p>
                        <p className="font-semibold text-gray-100">
                          {event.organizer}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 font-medium">
                          Location
                        </p>
                        <p className="font-semibold text-gray-100">
                          {event.Location}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 font-medium">
                          Date
                        </p>
                        <p className="font-semibold text-gray-100">
                          {formatDateTime(event.eventDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/join-event?eventId=${event.eventid}`}
                    className="ml-6 px-6 py-3 bg-gray-700 border-2 border-gray-600 text-gray-100 font-semibold rounded-lg hover:bg-gray-600 hover:border-gray-500 transition-colors whitespace-nowrap"
                  >
                    Click here to join event
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
