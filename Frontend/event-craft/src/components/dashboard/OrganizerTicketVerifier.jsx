import React, { useState, useRef } from "react";
import QrScannerReader from "./QrScannerReader";
import { useAttendance } from "../../context/AttendanceContext";
import { useNavigate } from "react-router-dom";
import apiService from "../../services/api";
import Spinner from "./Spinner";

const verifyTicketApi = async (code, extra = {}) => {
  let parsedData = {};
  try {
    const response = await apiService.verifyTicket(code);

    return {
      valid: true,
      attendeeName: response.user?.full_name,
      eventName: response.event?.title,
      eventId: parsedData.eventId || extra.eventId,
      checkedInAt: response.checkInTime
        ? new Date(response.checkInTime).toLocaleString()
        : new Date().toLocaleString(),
      eventDate: response.event?.event_date,
      eventStatus: response.event?.status,
    };
  } catch (e) {
    if (e.response?.data) {
      return {
        valid: false,
        message: e.response.data.message || "Verification failed",
        error: e.response.data.error,
      };
    }

    return {
      valid: false,
      message: e.message || "Invalid ticket format or network error",
    };
  }
};

const TicketVerifier = () => {
  const [mode, setMode] = useState(null);
  const [lastCode, setLastCode] = useState("");
  const lastCodeRef = useRef("");
  const [manualCode, setManualCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addAttendance } = useAttendance();
  const navigate = useNavigate();

  const verifyCode = async (code, extra = {}, restartScanner) => {
    setTimeout(() => {
      restartScanner();
    }, 1000);
    if (!code || code === lastCodeRef.current) return;
    lastCodeRef.current = code;
    setLastCode(code);
    setLoading(true);
    const res = await verifyTicketApi(code.trim(), extra);
    const merged = { ...res };
    setResult(merged);
    setLoading(false);

    if (merged.valid && merged.eventId) {
      addAttendance({
        eventId: merged.eventId,
        attendeeName: merged.attendeeName,
        code: merged.code,
      });
    }
  };

  const handleScan = (code, restartScanner) => {
    verifyCode(code, {}, restartScanner);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    verifyCode(manualCode, { eventId: 2, attendeeName: "Manual Attendee" });
  };

  return (
    <div
      className="
        relative mx-auto 
        w-[430px] h-[100px]
        max-w-full 
        sm:h-[20vw]
      "
    >
      <video
        ref={videoEl}
        className="w-full h-full object-cover rounded-xl shadow-sm"
      />

      <div
        ref={qrBoxEl}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        {!videoEl.current && (
          <div
            className="
              px-3 py-2 
              border-2 border-dashed border-emerald-500 
              text-emerald-500 text-xs 
              bg-white/60 
              rounded-md
            "
          >
            Align QR code in the box
          </div>
        )}
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="verifying ticket" />
            </div>
      )}

      {result && (
        <div
          className={`mt-3 border rounded-lg p-4 text-sm ${
            result.valid
              ? "border-emerald-400 bg-emerald-50"
              : "border-red-400 bg-red-50"
          }`}
        >
          {result.valid ? (
            <>
              <div className="font-semibold text-emerald-700 mb-1">
                Valid Ticket
              </div>
              <div>Attendee: {result.attendeeName}</div>
              <div>Event: {result.eventName}</div>
              <div>Checked in at: {result.checkedInAt}</div>

              {result.eventId && (
                <button
                  onClick={() =>
                    navigate(`/organizer/attendance/${result.eventId}`)
                  }
                  className="mt-3 inline-flex cursor-pointer items-center px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                >
                  View attendance list for this event
                </button>
              )}
            </>
          ) : (
            <>
              <div className="font-semibold text-red-700 mb-1">
                Invalid Ticket
              </div>
              <div className="text-red-600">
                {result.message || "This ticket is not recognized."}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default QrScannerReader;
