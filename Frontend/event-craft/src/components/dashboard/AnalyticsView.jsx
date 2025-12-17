import React, { useEffect, useState } from 'react';
import StatCard from './StatCard';
import apiService from '../../services/api';

const AnalyticsView = () => {
    const [insights, setInsights] = useState({
        summary: {
            totalEvents: 6,
            totalRegistrations: 3,
            totalAttendees: 1,
            occupancyRate: 0,
            showUpRate: 33
        },
        charts: {
            occupancyTrend: [
                { month: "Jul", rate: 0 },
                { month: "Aug", rate: 0 },
                { month: "Sep", rate: 0 },
                { month: "Oct", rate: 0 },
                { month: "Nov", rate: 0 },
                { month: "Dec", rate: 0 }
            ],
            categoryDistribution: [
                { label: "Technology", percentage: 67 },
                { label: "Business", percentage: 33 },
                { label: "Art", percentage: 0 },
                { label: "Sports", percentage: 0 }
            ]
        },
        recentActivity: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                const data = await apiService.getAnalyticsInsights();
                if (data) {
                    setInsights(prev => ({
                        ...prev,
                        ...data,
                        summary: { ...prev.summary, ...data.summary },
                        charts: { ...prev.charts, ...data.charts },
                        recentActivity: data.recentActivity || []
                    }));
                }
            } catch (error) {
                console.error("Error fetching analytics:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchInsights();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
            </div>
        );
    }

    const CHART_COLORS = ['#000000', '#4B5563', '#9CA3AF', '#E5E7EB', '#D1D5DB'];

    return (
        <>
            <div className="mb-8">
                <h2 className="text-2xl font-bold">Event Impact & Reach</h2>
                <p className="text-gray-500">Track attendance, occupancy, and community engagement.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                    label="Avg. Occupancy Rate"
                    value={`${insights.summary?.occupancyRate || 0}%`}
                    trend="+5%"
                    positive={true}
                />
                <StatCard
                    label="Show-Up Rate"
                    value={`${insights.summary?.showUpRate || 0}%`}
                    trend="+12%"
                    positive={true}
                />
                <StatCard
                    label="Total Registrations"
                    value={insights.summary?.totalRegistrations || 0}
                    trend="+128"
                    positive={true}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-white p-8 rounded-[2rem] border border-gray-200 shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Occupancy Trend (Last 6 Months)</h3>
                    <div className="h-64 flex items-end justify-between gap-2 relative">
                        {insights.charts?.occupancyTrend && insights.charts.occupancyTrend.length > 0 ? (
                            insights.charts.occupancyTrend.map((item, idx) => {
                                const val = Number(item.rate) || 0;
                                const heightPercent = val === 0 ? 0 : Math.max(val, 5);
                                return (
                                    <div key={idx} className="flex flex-col items-center gap-2 flex-1 group cursor-pointer h-full justify-end">
                                        <div className="relative w-full bg-gray-50 rounded-t-xl overflow-hidden h-full flex items-end">
                                            {heightPercent > 0 && (
                                                <div
                                                    className="w-full bg-black group-hover:bg-gray-800 transition-all duration-500 rounded-t-xl relative"
                                                    style={{ height: `${heightPercent}%` }}
                                                >
                                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                                                        {val}%
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-xs font-bold text-gray-300">{item.month}</span>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">No events in this period</div>
                        )}

                        {insights.charts?.occupancyTrend?.every(i => Number(i.rate) === 0) && (
                            <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400 pointer-events-none pb-8">
                                No events in this period
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[2rem] border border-gray-200 shadow-sm flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Interests by Category</h3>
                    {insights.charts?.categoryDistribution && insights.charts.categoryDistribution.length > 0 ? (
                        <>
                            <div className="flex-1 flex items-center justify-center relative">
                                <div
                                    className="w-64 h-64 rounded-full relative"
                                    style={{
                                        background: `conic-gradient(
                                            ${insights.charts.categoryDistribution.map((cat, i, arr) => {
                                            const start = arr.slice(0, i).reduce((sum, c) => sum + (Number(c.percentage) || 0), 0);
                                            const end = start + (Number(cat.percentage) || 0);
                                            return `${CHART_COLORS[i % CHART_COLORS.length]} ${start}% ${end}%`;
                                        }).join(', ')}
                                        )`
                                    }}
                                >
                                    <div className="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full flex items-center justify-center flex-col">
                                        <span className="text-3xl font-black text-gray-900">{insights.summary?.totalRegistrations || 0}</span>
                                        <span className="text-xs text-gray-500 font-bold uppercase">STUDENTS</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-center gap-4 mt-8 flex-wrap">
                                {insights.charts.categoryDistribution.map((cat, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}></div>
                                        <span className="text-sm font-medium text-gray-600">{cat.label} ({cat.percentage}%)</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">No category data available</div>
                    )}
                </div>
            </div>

            {insights.recentActivity && insights.recentActivity.length > 0 && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
                    <h3 className="font-bold text-lg mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                        {insights.recentActivity.map((activity) => (
                            <div key={activity.id} className="flex items-start gap-4 p-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                                <div className={`w-2 h-2 mt-2 rounded-full ${activity.action.toLowerCase().includes('approved') ? 'bg-green-500' :
                                    activity.action.toLowerCase().includes('pending') ? 'bg-yellow-500' :
                                        'bg-blue-500'
                                    }`}></div>
                                <div>
                                    <p className="text-sm text-gray-800">{activity.action}</p>
                                    <span className="text-xs text-gray-400">
                                        {new Date(activity.date).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
};

export default AnalyticsView;
