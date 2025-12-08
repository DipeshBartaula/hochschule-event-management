import React, { createContext, useContext, useState } from "react";

const AttendanceContext = createContext(null);

export const AttendanceProvider = ({ children }) => {
  const [records, setRecords] = useState([]); 
  // each: { id, eventId, attendeeName, code, checkedInAt }

  const addAttendance = ({ eventId, attendeeName, code }) => {
    const checkedInAt = new Date().toISOString();

    // optional: prevent exact duplicate (same event + code)
    setRecords((prev) => {
      const exists = prev.some(
        (r) => r.eventId === eventId && r.code === code
      );
      if (exists) return prev;

      return [
        ...prev,
        {
          id: `${eventId}-${code}-${Date.now()}`,
          eventId,
          attendeeName,
          code,
          checkedInAt,
        },
      ];
    });
  };

  const getAttendanceByEvent = (eventId) =>
    records.filter((r) => r.eventId === Number(eventId));

  return (
    <AttendanceContext.Provider
      value={{ records, addAttendance, getAttendanceByEvent }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => useContext(AttendanceContext);
