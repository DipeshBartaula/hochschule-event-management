import React from 'react';
import StatCard from './StatCard';

const AnalyticsView = () => {
    return (
        <>
            <div className="mb-8">
                <h2 className="text-2xl font-bold">Analytics & Insights</h2>
                <p className="text-gray-500">Track your event performance and revenue.</p>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard label="Total Revenue" value="$12,500" trend="+15%" positive={true} />
                <StatCard label="Tickets Sold" value="850" trend="+8%" positive={true} />
                <StatCard label="Page Views" value="45.2k" trend="+22%" positive={true} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Revenue Bar Chart */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-200 shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Revenue Overview (Last 6 Months)</h3>
                    <div className="h-64 flex items-end justify-between gap-2">
                        {[
                            { month: 'May', value: 40, label: '$4k' },
                            { month: 'Jun', value: 65, label: '$6.5k' },
                            { month: 'Jul', value: 45, label: '$4.5k' },
                            { month: 'Aug', value: 80, label: '$8k' },
                            { month: 'Sep', value: 55, label: '$5.5k' },
                            { month: 'Oct', value: 90, label: '$9k' },
                        ].map((item, idx) => (
                            <div key={idx} className="flex flex-col items-center gap-2 flex-1 group cursor-pointer">
                                <div className="relative w-full bg-gray-100 rounded-t-xl overflow-hidden h-full flex items-end">
                                    <div
                                        className="w-full bg-black group-hover:bg-gray-800 transition-all duration-500 rounded-t-xl relative"
                                        style={{ height: `${item.value}%` }}
                                    >
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            {item.label}
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs font-bold text-gray-500">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Category Pie Chart */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-200 shadow-sm flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Sales by Category</h3>
                    <div className="flex-1 flex items-center justify-center relative">
                        {/* CSS Conic Gradient Pie Chart */}
                        <div
                            className="w-64 h-64 rounded-full relative"
                            style={{
                                background: 'conic-gradient(#000000 0% 35%, #4B5563 35% 60%, #9CA3AF 60% 80%, #E5E7EB 80% 100%)'
                            }}
                        >
                            {/* Inner Circle for Donut Effect */}
                            <div className="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full flex items-center justify-center flex-col">
                                <span className="text-3xl font-black text-gray-900">850</span>
                                <span className="text-xs text-gray-500 font-bold uppercase">Total Sales</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-center gap-6 mt-8 flex-wrap">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-black"></div>
                            <span className="text-sm font-medium text-gray-600">Sports (35%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-600"></div>
                            <span className="text-sm font-medium text-gray-600">Music (25%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                            <span className="text-sm font-medium text-gray-600">Tech (20%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                            <span className="text-sm font-medium text-gray-600">Other (20%)</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AnalyticsView;
