import React, { useState } from 'react';
import { FaQrcode, FaCheckCircle, FaTimesCircle, FaCamera } from 'react-icons/fa';
import { mockVerifyTicket } from '../../services/mockTicketService';
const TicketScanner = () => {
    const [scanCode, setScanCode] = useState('');
    const [scanResult, setScanResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const handleSimulateScan = async (e) => {
        e.preventDefault();
        if (!scanCode) return;
        setIsLoading(true);
        setScanResult(null);
        try {
            const result = await mockVerifyTicket(scanCode);
            setScanResult(result);
        } catch (error) {
            setScanResult({ valid: false, message: "System Error" });
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-light mb-8 text-gray-900">Scan Tickets</h2>
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm mb-8">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaCamera className="text-3xl text-gray-400" />
                    </div>
                    <p className="text-gray-500">
                        Camera access is disabled in browser mode.
                        <br />
                        Please enter the ticket code manually to simulate a scan.
                    </p>
                </div>
                <form onSubmit={handleSimulateScan} className="flex gap-4">
                    <input
                        type="text"
                        value={scanCode}
                        onChange={(e) => setScanCode(e.target.value)}
                        placeholder="Enter code (Try: VALID123)"
                        className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none"
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="px-8 py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-colors disabled:opacity-50"
                    >
                        {isLoading ? 'Verifying...' : 'Simulate Scan'}
                    </button>
                </form>
            </div>
            {}
            {scanResult && (
                <div className={`p-8 rounded-2xl border ${scanResult.valid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} animate-in fade-in slide-in-from-bottom-4 duration-300`}>
                    <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${scanResult.valid ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {scanResult.valid ? <FaCheckCircle size={24} /> : <FaTimesCircle size={24} />}
                        </div>
                        <div>
                            <h3 className={`text-xl font-bold mb-1 ${scanResult.valid ? 'text-green-800' : 'text-red-800'}`}>
                                {scanResult.valid ? 'Ticket Verified' : 'Invalid Ticket'}
                            </h3>
                            {scanResult.valid ? (
                                <div className="text-green-700 space-y-1">
                                    <p className="font-medium">Welcome, {scanResult.data.attendeeName}!</p>
                                    <p className="text-sm opacity-80">Event: {scanResult.data.eventName}</p>
                                    <p className="text-sm opacity-80">Checked In: {scanResult.data.checkedInAt}</p>
                                </div>
                            ) : (
                                <p className="text-red-600">{scanResult.message}</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default TicketScanner;
