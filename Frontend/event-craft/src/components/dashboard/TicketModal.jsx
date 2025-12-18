import html2canvas from "html2canvas";
import { QRCodeCanvas } from "qrcode.react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const handleDownload = async (eventDetails) => {
  const element = document.getElementById("ticket-modal-content");
  if (!element) {
    Swal.fire({
      title: 'Error:',
        text: `Ticket element not found!`,
        icon: 'error',
        confirmButtonColor: '#000000'
    })
    return;
  }

  try {
    const canvas = await html2canvas(element, {
      useCORS: true,
      backgroundColor: "#ffffff",
      scale: 2,
      logging: false,
      allowTaint: true,
    });

    const data = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = data;
    link.download = `Ticket-${eventDetails.eventName.replace(/\s+/g, "-")}.png`;
    link.click();
  } catch (error) {
    console.error("Download failed", error);
    Swal.fire({
      title: 'Error:',
        text: `Download failed!`,
        icon: 'error',
        confirmButtonColor: '#000000'
    })
  }
};


const TicketModal = ({ qrString, eventDetails, onClose }) => {
  if (!eventDetails) return null;

  const navigate = useNavigate();

  // Close modal on background click
  const handleBgClick = (e) => {
    if (e.target === e.currentTarget && onClose) onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={handleBgClick}
    >
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative flex flex-col items-center animate-in fade-in zoom-in duration-300">
        <div
          id="ticket-modal-content"
          className="w-full flex flex-col items-center p-4"
          style={{ backgroundColor: "#ffffff", color: "#000000" }}
        >
          <h3 className="text-2xl font-bold mb-2" style={{ color: "#111827" }}>
            Event Ticket
          </h3>
          <p className="text-sm mb-6 text-center" style={{ color: "#6b7280" }}>
            Scan at the entrance
          </p>

          <div
            className="p-4 rounded-xl mb-6"
            style={{ backgroundColor: "#ffffff", border: "2px dashed #d1d5db" }}
          >
            <QRCodeCanvas value={qrString} size={192} level="H" />
          </div>

          <div className="text-center mb-6">
            <p className="font-bold text-lg" style={{ color: "#000000" }}>
              {eventDetails.eventName}
            </p>
            <p className="text-sm" style={{ color: "#6b7280" }}>
              {eventDetails.eventDate} • {eventDetails.location}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => handleDownload(eventDetails)}
            className="w-full py-3 cursor-pointer bg-white border-2 border-black text-black rounded-xl font-bold hover:bg-gray-50 transition-transform active:scale-95"
          >
            Download Ticket
          </button>
          <button
            onClick={() => navigate("/user-dashboard?view=my-events")}
            className="w-full py-3 cursor-pointer bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform active:scale-95"
          >
            Go to My Events
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketModal;
