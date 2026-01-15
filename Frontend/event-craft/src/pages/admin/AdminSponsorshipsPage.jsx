import React, { useState } from 'react';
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

    // Mock requests (Pending first)
    const [requests, setRequests] = useState([
        { id: 1, eventName: 'Tech Conference 2026', date: '2026-01-14', status: 'Pending', reason: 'Expecting 500+ attendees, great visibility.' },
        { id: 4, eventName: 'React Summit', date: '2026-02-01', status: 'Pending', reason: 'Community gathering.' },
        { id: 2, eventName: 'Community Cleanup', date: '2025-12-20', status: 'Approved', reason: 'Charity event for local park.' },
        { id: 3, eventName: 'Music Festival', date: '2025-11-10', status: 'Declined', reason: 'Budget constraints.' },
    ]);

    const handleApprove = (id) => {
        Swal.fire({
            title: 'Approve Sponsorship?',
            text: "This will grant sponsorship benefits to the event.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            confirmButtonText: 'Yes, Approve'
        }).then((result) => {
            if (result.isConfirmed) {
                setRequests(requests.map(r => r.id === id ? { ...r, status: 'Approved' } : r));
                Swal.fire('Approved!', 'Sponsorship has been granted.', 'success');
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
        }).then((result) => {
            if (result.isConfirmed) {
                setRequests(requests.map(r => r.id === id ? { ...r, status: 'Declined' } : r));
                Swal.fire('Declined', 'Sponsorship request has been declined.', 'info');
            }
        });
    };

    const pendingRequests = requests.filter(r => r.status === 'Pending');
    const pastRequests = requests.filter(r => r.status !== 'Pending');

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
                                <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full">{pendingRequests.length}</span>
                            </h2>
                            <div className="space-y-4">
                                {pendingRequests.map(req => (
                                    <RequestStatusCard
                                        key={req.id}
                                        request={req}
                                        isAdmin={true}
                                        onApprove={handleApprove}
                                        onDecline={handleDecline}
                                    />
                                ))}
                                {pendingRequests.length === 0 && (
                                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl text-center text-gray-500 border border-dashed">
                                        No pending requests.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Request History</h2>
                            <div className="space-y-4 opacity-75 grayscale-[0.3]">
                                {pastRequests.map(req => (
                                    <RequestStatusCard
                                        key={req.id}
                                        request={req}
                                        isAdmin={true}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminSponsorshipsPage;
