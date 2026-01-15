import React, { useEffect, useState } from 'react';
import StatCard from './StatCard';
import apiService from '../../services/api';
import { useAuth } from '../../context/AuthProvider';

const DashboardOverview = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalEvents: 0,
        totalAttendees: 0,
        averageRating: 0,
        trends: {
            events: '0%',
            attendees: '0%',
            rating: '0'
        }
    });
    const [topEvents, setTopEvents] = useState([]);
    const [recentReviews, setRecentReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const FILE_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'https://gdsd-project-group-3.onrender.com';

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, topEventsData, reviewsData] = await Promise.all([
                    apiService.getOrganizerStats(),
                    apiService.getTopPerformingEvents(),
                    apiService.getRecentReviews()
                ]);

                setStats(statsData || {
                    totalEvents: 0,
                    totalAttendees: 0,
                    averageRating: 0,
                    trends: { events: '0%', attendees: '0%', rating: '0' }
                });
                setTopEvents(topEventsData || []);
                setRecentReviews(reviewsData || []);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
            </div>
        );
    }

    const formatTrend = (value) => {
        if (!value) return "0%";
        return value;
    };

    const isPositive = (trendStr) => {
        if (!trendStr) return false;
        return !trendStr.startsWith('-');
    };

    return (
        <>
            <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                    label="Total Events"
                    value={stats.totalEvents}
                    trend={formatTrend(stats.trends?.events)}
                    positive={isPositive(stats.trends?.events)}
                />
                <StatCard
                    label="Total Attendees"
                    value={stats.totalAttendees?.toLocaleString() || 0}
                    trend={formatTrend(stats.trends?.attendees)}
                    positive={isPositive(stats.trends?.attendees)}
                />
                <StatCard
                    label="Avg. Rating"
                    value={Number(stats.averageRating).toFixed(1)}
                    trend={formatTrend(stats.trends?.rating)}
                    positive={isPositive(stats.trends?.rating)}
                />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg">Top Performing Events</h3>
                    </div>
                    <div className="space-y-4">
                        {topEvents.length > 0 ? (
                            topEvents.map((event, i) => (
                                <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                                    <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
                                        <img
                                            src={event.thumbnail
                                                ? (event.thumbnail.startsWith('http') ? event.thumbnail : `${FILE_BASE}/${event.thumbnail}`)
                                                : `https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-4.0.3&auto=format&fit=crop&w=112&q=80`}
                                            alt={event.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-sm group-hover:text-blue-600 transition-colors">{event.title}</h4>
                                        <p className="text-xs text-gray-500">
                                            {event.attendees} Attendees • {event.registeredCount} Registered
                                        </p>
                                    </div>
                                    {event.status && (
                                        (user?.role === 'Admin' || user?.role === 'EventOwner') ? (
                                            // Admin/EventOwner: Show all statuses
                                            <span className={`text-xs font-bold px-2 py-1 rounded-md ${event.status === 'Approved' ? 'text-green-600 bg-green-50' :
                                                event.status === 'Ongoing' ? 'text-blue-600 bg-blue-50' :
                                                event.status === 'Ended' ? 'text-gray-600 bg-gray-50' :
                                                event.status === 'Pending' ? 'text-yellow-600 bg-yellow-50' :
                                                    'text-gray-600 bg-gray-50'
                                                }`}>
                                                {event.status || 'Active'}
                                            </span>
                                        ) : (
                                            // User/Guest: Only show "Ongoing" or "Upcoming" (for Approved)
                                            (event.status === 'Ongoing' || event.status === 'Approved') && (
                                                <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                                                    event.status === 'Ongoing' ? 'text-blue-600 bg-blue-50' :
                                                    'text-green-600 bg-green-50' // For Approved shown as Upcoming
                                                }`}>
                                                    {event.status === 'Ongoing' ? 'Ongoing' : 'Upcoming'}
                                                </span>
                                            )
                                        )
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-gray-500 py-4">No top events yet.</div>
                        )}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg">Recent Reviews</h3>
                    </div>
                    <div className="space-y-4">
                        {recentReviews.length > 0 ? (
                            recentReviews.map((review, i) => (
                                <div key={i} className="p-3 border border-gray-100 rounded-xl hover:border-gray-300 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 bg-gray-200 rounded-full overflow-hidden">
                                                <img
                                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(review.userName || 'User')}&background=random`}
                                                    alt={review.userName}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <span className="text-xs font-bold">{review.userName || 'Anonymous'}</span>
                                        </div>
                                        <div className="flex text-yellow-400 text-xs">
                                            {'★'.repeat(Math.round(review.rating))}
                                            {'☆'.repeat(5 - Math.round(review.rating))}
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-600 line-clamp-2">"{review.comment}"</p>
                                    <p className="text-[10px] text-gray-400 mt-1">{review.eventName}</p>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-gray-500 py-4">No reviews yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default DashboardOverview;
