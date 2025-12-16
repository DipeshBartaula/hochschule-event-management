import React, { useState } from "react";
import QrScannerReader from "./QrScannerReader";
import { useAttendance } from "../../context/AttendanceContext";
import { useNavigate } from "react-router-dom";
import apiService from "../../services/api";
import Swal from 'sweetalert2';

const verifyTicketApi = async (code, extra = {}) => {
  let parsedData = {};
  try {
    parsedData = JSON.parse(code);
    const response = await apiService.verifyTicket(
      parsedData.ticketCode,
      extra
    );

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
  const [manualCode, setManualCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addAttendance } = useAttendance();
  const navigate = useNavigate();

  const verifyCode = async (code, extra = {}) => {
    if (!code || code === lastCode) return;
    setLastCode(code);
    setLoading(true);
    // setResult(null);
    const res = await verifyTicketApi(code.trim(), extra);
    const merged = { ...res };
    setResult(merged);
    setLoading(false);

    if (merged.valid) {
      alert(`Valid Ticket!\nAttendee: ${merged.attendeeName}\nEvent: ${merged.eventName}\nTime: ${merged.checkedInAt}`);
    } else {
      alert(`Invalid Ticket: ${merged.message || 'This ticket is not valid.'}`);
    }

    if (merged.valid && merged.eventId) {
      addAttendance({
        eventId: merged.eventId,
        attendeeName: merged.attendeeName,
        code: merged.code,
      });
    }
  };

  const handleScan = (raw) => {
    console.log("Scanned QR data:", raw);
    verifyCode(raw, {});
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();

    verifyCode(manualCode, { eventId: 2, attendeeName: "Manual Attendee" });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <h2 className="text-xl font-semibold mb-4">Verify Ticket</h2>
      <p className="text-sm text-gray-600 mb-4">
        Choose how you want to verify the attendee&apos;s ticket.
      </p>

      {!mode && (
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setMode("scan")}
            className="flex-1 px-4 py-2 cursor-pointer rounded-lg border border-emerald-600 text-emerald-600 text-sm font-medium hover:bg-emerald-50"
          >
            Scan QR with camera
          </button>
          <button
            onClick={() => setMode("manual")}
            className="flex-1 px-4 py-2 cursor-pointer rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50"
          >
            Enter ticket code
          </button>
        </div>
      )}

      {mode === "scan" && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium text-gray-800">Scan QR</h3>
            <button
              onClick={() => setMode(null)}
              className="text-xs cursor-pointer text-gray-500 hover:text-gray-700"
            >
              Change option
            </button>
          </div>
          <QrScannerReader onResult={handleScan} />
        </div>
      )}

      {mode === "manual" && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium text-gray-800">Enter code</h3>
            <button
              onClick={() => setMode(null)}
              className="text-xs cursor-pointer text-gray-500 hover:text-gray-700"
            >
              Change option
            </button>
          </div>
          <form onSubmit={handleManualSubmit} className="flex gap-3">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Enter ticket code"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !manualCode.trim()}
              className="px-4 py-2 cursor-pointer rounded-lg bg-emerald-600 text-white text-sm font-medium disabled:opacity-60"
            >
              Verify
            </button>
          </form>
        </div>
      )}

      <div className="mt-2 text-xs text-gray-500">
        Last checked code: {lastCode || "—"}
      </div>

      {loading && (
        <div className="mt-3 text-sm text-gray-500">Checking ticket...</div>
      )}

      {result && (
        <div
          className={`mt-3 border rounded-lg p-4 text-sm ${result.valid
              ? "border-emerald-400 bg-emerald-50"
              : "border-red-400 bg-red-50"
            }`}
        >
          {result.valid ? (
            <>
              <div className="font-semibold text-emerald-700 mb-1">
                Valid Ticket
              </div>
              <div>Code: {result.code}</div>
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
              <div>Code: {result.code}</div>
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

export default TicketVerifier;
