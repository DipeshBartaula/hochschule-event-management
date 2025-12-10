import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { QRCodeCanvas } from 'qrcode.react';
const TicketModal = ({ isOpen, onClose, event, attendeeName = "Valued Attendee" }) => {
    if (!isOpen || !event) return null;
    const modalRef = useRef(null);
    const handleDownload = async () => {
        const element = document.getElementById('ticket-modal-content-view');
        if (!element) return;
        try {
            const canvas = await html2canvas(element, {
                useCORS: true,
                backgroundColor: '#ffffff',
                scale: 2,
                logging: false,
            });
            const data = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = data;
            link.download = `Ticket-${event.eventName}.png`;
            link.click();
        } catch (error) {
            console.error("Download failed", error);
            alert("Download failed via TicketModal.");
        }
    };
    const qrValue = event.qrCode || JSON.stringify({
        type: 'ACCESS_TICKET',
        valid: true,
        attendeeName: attendeeName,
        eventName: event.eventName,
        eventId: event.eventId,
        generatedAt: new Date().toISOString()
    });
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div
                ref={modalRef}
                className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative flex flex-col items-center"
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    id="ticket-modal-content-view"
                    className="w-full flex flex-col items-center p-4"
                    style={{ backgroundColor: '#ffffff', color: '#000000' }}
                >
                    <h3 className="text-2xl font-bold mb-2" style={{ color: '#111827' }}>Event Ticket</h3>
                    <p className="text-sm mb-6 text-center" style={{ color: '#6b7280' }}>Scan at the entrance</p>
                    <div className="p-4 rounded-xl mb-6" style={{ backgroundColor: '#ffffff', border: '2px dashed #d1d5db' }}>
                        <QRCodeCanvas
                            value={qrValue}
                            size={192}
                            level="H"
                        />
                    </div>
                    <div className="text-center mb-2">
                        <p className="font-bold text-lg" style={{ color: '#000000' }}>{event.eventName}</p>
                        <p className="text-sm" style={{ color: '#6b7280' }}>{event.eventDate} • {event.location || "Online"}</p>
                    </div>
                </div>
                <div className="flex flex-col gap-3 w-full mt-4">
                    <button
                        onClick={handleDownload}
                        className="w-full py-3 bg-white border-2 border-black text-black rounded-xl font-bold hover:bg-gray-50 transition-transform active:scale-95"
                    >
                        Download Ticket
                    </button>
                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-transform active:scale-95"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
export default TicketModal;
