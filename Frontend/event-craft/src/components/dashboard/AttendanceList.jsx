import React from "react";
import { useParams } from "react-router-dom";
import { useAttendance } from "../../context/AttendanceContext";
import { MOCK_EVENTS } from "../../data/mockEvents";

const AttendanceList = () => {
  const { eventId } = useParams();
  const { getAttendanceByEvent } = useAttendance();

  const records = getAttendanceByEvent(eventId);
  const event = MOCK_EVENTS.find(e => e.eventId === Number(eventId));

  if (!event) {
    return <div className="p-8 text-center text-gray-500">Event not found</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold mb-2">
        Attendance – {event.eventName}
      </h1>
      <p className="text-sm text-gray-600 mb-6">
        Event date: {event.eventDate} · Location: {event.location}
      </p>

      {records.length === 0 ? (
        <div className="text-sm text-gray-500">No attendees checked in yet.</div>
      ) : (
        <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-2 border-b">#</th>
              <th className="text-left px-4 py-2 border-b">Attendee</th>
              <th className="text-left px-4 py-2 border-b">Ticket Code</th>
              <th className="text-left px-4 py-2 border-b">Checked in at</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r, idx) => (
              <tr key={r.id} className="odd:bg-white even:bg-gray-50">
                <td className="px-4 py-2 border-b">{idx + 1}</td>
                <td className="px-4 py-2 border-b">{r.attendeeName}</td>
                <td className="px-4 py-2 border-b">{r.code}</td>
                <td className="px-4 py-2 border-b">
                  {new Date(r.checkedInAt).toLocaleTimeString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AttendanceList;
