import React from 'react';
import { FaDownload } from 'react-icons/fa';
import html2canvas from 'html2canvas';
import { QRCodeCanvas } from 'qrcode.react';
import Swal from 'sweetalert2';

const TicketModal = ({ event, onClose, user }) => {
    if (!event) return null;

    const qrValue = JSON.stringify({
        ticketCode: `VALID123-${event.eventId}`,
        eventId: event.eventId,
        eventName: event.eventName,
        attendeeName: user?.full_name || "Valued Attendee"
    });

    const handleDownload = async () => {
        const element = document.getElementById('ticket-download-content');
        if (!element) {
            alert("Ticket element not found!");
            return;
        }

        try {
            const canvas = await html2canvas(element, {
                useCORS: true,
                backgroundColor: '#ffffff',
                scale: 2,
                logging: false,
                allowTaint: true,
            });

            const data = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = data;
            link.download = `Ticket-${event.eventName.replace(/\s+/g, '-')}.png`;
            link.click();
        } catch (error) {
            console.error("Download failed", error);
            alert("Download failed: " + error.message);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 flex flex-col items-center animate-fadeIn" onClick={e => e.stopPropagation()}>

                {/* Capture Area */}
                <div id="ticket-download-content" className="w-full flex flex-col items-center p-4 bg-white">
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Event Ticket</h2>
                    <p className="text-sm text-gray-500 mb-6">Scan at the entrance</p>

                    <div className="bg-white p-2 border-2 border-dashed border-gray-200 rounded-xl mb-6">
                        <QRCodeCanvas
                            value={qrValue}
                            size={192}
                            level="H"
                        />
                    </div>

                    <div className="text-center mb-8 w-full">
                        <h3 className="font-bold text-lg text-gray-900 mb-1">{event.eventName}</h3>
                        <p className="text-sm text-gray-500">{event.eventDate || 'Date TBA'}</p>
                        <p className="text-xs text-gray-400 mt-1 truncate px-4">{event.location}</p>
                    </div>
                </div>

                <div className="w-full flex flex-col gap-3">
                    <button
                        onClick={handleDownload}
                        className="w-full bg-white border cursor-pointer border-black hover:bg-gray-50 text-black font-bold py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                    >
                        <FaDownload /> Download Ticket
                    </button>

                    <button
                        onClick={onClose}
                        className="w-full bg-black cursor-pointer hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TicketModal;
