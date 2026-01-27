import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';
import Sidebar from '../../components/dashboard/Sidebar';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { useAuth } from '../../context/AuthProvider';
import { getSidebarItems } from '../../config/sidebarConfig';
import RequestStatusCard from '../../components/sponsorship/RequestStatusCard';
import Swal from 'sweetalert2';

const AdminSponsorshipsPage = () => {
    const { user } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const menuItems = getSidebarItems(user);

    const [requests, setRequests] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const [pendingData, historyData] = await Promise.all([
                apiService.getPendingSponsorships(),
                apiService.getSponsorshipHistory()
            ]);

            const formatRequest = (item) => ({
                ...item,
                id: item.event_id,
                eventName: item.title,
                date: item.created_at,
                reason: item.sponsorship_reason,
                status: item.sponsorship_status === 'APPROVED' ? 'Approved' :
                    item.sponsorship_status === 'REJECTED' ? 'Declined' :
                        item.sponsorship_status === 'PENDING' ? 'Pending' :
                            'Pending',
                organizerName: item.User?.full_name,
                organizerEmail: item.User?.email
            });

            setRequests(pendingData.map(formatRequest));
            setHistory(historyData.map(formatRequest));
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'Failed to fetch sponsorship requests', 'error');
        } finally {
            setLoading(false);
        }
    };

    useState(() => {
        fetchRequests();
    }, []);

    const handleApprove = (id) => {
        Swal.fire({
            title: 'Approve Sponsorship?',
            text: "This will grant sponsorship benefits to the event.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            confirmButtonText: 'Yes, Approve'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await apiService.approveSponsorship(id);
                    Swal.fire('Approved!', 'Sponsorship has been granted.', 'success');
                    fetchRequests();
                } catch (error) {
                    Swal.fire('Error', 'Failed to approve sponsorship', 'error');
                }
            }
        });
    };

    const handleDecline = (id) => {
        Swal.fire({
            title: 'Decline Sponsorship?',
            text: "This request will be rejected.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Yes, Decline'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await apiService.rejectSponsorship(id);
                    Swal.fire('Declined', 'Sponsorship request has been declined.', 'info');
                    fetchRequests();
                } catch (error) {
                    Swal.fire('Error', 'Failed to reject sponsorship', 'error');
                }
            }
        });
    };

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Sidebar */}
            <Sidebar
                activeView="sponsorships"
                setActiveView={() => { }}
                menuItems={menuItems}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
                <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="mb-8">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                                Pending Requests
                                <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full">{requests.length}</span>
                            </h2>
                            <div className="space-y-4">
                                {requests.map(req => (
                                    <RequestStatusCard
                                        key={req.id}
                                        request={req}
                                        isAdmin={true}
                                        onApprove={handleApprove}
                                        onDecline={handleDecline}
                                    />
                                ))}
                                {requests.length === 0 && (
                                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl text-center text-gray-500 border border-dashed">
                                        No pending requests.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Request History</h2>
                            <div className="space-y-4 opacity-75 grayscale-[0.3]">
                                {history.map(req => (
                                    <RequestStatusCard
                                        key={req.id}
                                        request={req}
                                        isAdmin={true}
                                    />
                                ))}
                                {history.length === 0 && (
                                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl text-center text-gray-500 border border-dashed">
                                        No history found.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminSponsorshipsPage;
