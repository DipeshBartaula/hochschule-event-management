import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiConfig from "../config/api";
// import { ChevronDown } from 'lucide-react';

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

export default function MyEvents() {
  const [userEvents, setEvents] = useState([]);
  const [filterStatus, setFilterStatus] = useState("Upcoming");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch events from API
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${apiConfig.API_BASE_URL}/user/1/events`);
        if (!response.ok) throw new Error("Failed to fetch events");

        const data = await response.json();
        console.log("Fetched events:", data);
        setEvents(data);
      } catch (error) {
        console.error("Error fetching events:", error);
        setEvents([
          {
            id: 1,
            title: "Football Game",
            organizer: "Mr. Y",
            location: "xyz Park, Fulda",
            date: "09/11/2025",
            status: "Upcoming",
          },
          {
            id: 2,
            title: "Basketball Tournament",
            organizer: "Mr. Z",
            location: "Sports Complex, Fulda",
            date: "15/11/2025",
            status: "Upcoming",
          },
          {
            id: 3,
            title: "Coffee Meet & Greet",
            organizer: "Ms. A",
            location: "Café Central, Fulda",
            date: "20/11/2025",
            status: "Upcoming",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);


  const handleChat = (userEvent) => {
    const userId = 1; 
    const eventName =
      userEvent?.event?.name || "Event";
    // const encoded = encodeURIComponent(eventName);
    navigate(`/chat?userId=${userId}&eventName=${eventName}`);
  };
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 pb-10">
      <div className="bg-gray-800 border-b border-gray-700 mb-10">
        <div className="mx-auto px-6 py-4 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-2">
            EventCraft
          </h1>
        </div>
      </div>
      <div className="max-w-5xl mx-auto text-center">
        <Link
          to="/join-event"
          className="inline-block px-6 py-2 bg-indigo-500 text-white font-semibold rounded-full shadow-md hover:bg-indigo-600 transition"
        >
          ← Back to Join Event
        </Link>
      </div>
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white">
            My Events List
          </h1>

          <div className="relative inline-block">
            <button
              onClick={() =>
                setFilterStatus(
                  filterStatus === "Upcoming" ? "Past" : "Upcoming"
                )
              }
              className="flex items-center gap-2 px-6 py-2 border-2 border-gray-600 bg-gray-800 text-gray-100 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition-colors font-semibold"
            >
              <span>{filterStatus}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading events...</p>
          </div>
        ) : userEvents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">
              No {filterStatus.toLowerCase()} events found
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {userEvents.map((userEvent) => (
              <div
                key={userEvent.id}
                className="bg-gray-800 border-2 border-gray-700 rounded-2xl p-6 hover:border-gray-600 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h2 className="text-2xl font-bold text-white mb-3">
                        {userEvent.event?.name}
                      </h2>
                      <div className="md:flex-shrink-0">
                        <button
                         onClick={() => handleChat(userEvent)}
                         className="w-full md:w-auto px-6 py-3 bg-gray-700 border-2 border-gray-600 text-gray-100 font-semibold rounded-lg hover:bg-gray-600 hover:border-gray-500 transition-colors">
                          Click here for group chat
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-2 gap-4 text-gray-300">
                      <div>
                        <p className="text-sm font-medium text-gray-400">
                          Organizer
                        </p>
                        <p className="font-semibold text-gray-100">
                          {userEvent.event?.organizer}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400">
                          Date
                        </p>
                        <p className="font-semibold text-gray-100">
                          {formatDateTime(userEvent.event?.eventDate)}
                        </p>
                      </div>
                      <div className="col-span-2 md:col-span-1">
                        <p className="text-sm font-medium text-gray-400">
                          Location
                        </p>
                        <p className="font-semibold text-gray-100">
                          {userEvent.event?.Location}
                        </p>
                      </div>
                    </div>

                    {/* ---------------------- SHOW PARTICIPATION INFO ---------------------- */}
                    <div className="mt-4 bg-gray-900 rounded-xl border border-gray-700 p-4">
                      <h3 className="text-lg font-bold text-white mb-2">
                        Your Registration Info
                      </h3>

                      <p className="text-gray-300">
                        <span className="font-semibold">Name:</span>{" "}
                        {userEvent.firstName} {userEvent.lastName}
                      </p>

                      <p className="text-gray-300 mt-1">
                        <span className="font-semibold">Email:</span>{" "}
                        {userEvent.email}
                      </p>
                    </div>
                    {/* -------------------------------------------------------------------- */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
