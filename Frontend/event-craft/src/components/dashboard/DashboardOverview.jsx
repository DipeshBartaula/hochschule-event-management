import React from 'react';
import StatCard from './StatCard';
const DashboardOverview = ({ events }) => {
    return (
        <>
            <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard label="Total Events" value={events.length} trend="+12%" positive={true} />
                <StatCard label="Total Attendees" value="1,234" trend="+5%" positive={true} />
                <StatCard label="Avg. Rating" value="4.8" trend="+0.2" positive={true} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg">Top Performing Events</h3>
                        <button className="text-sm cursor-pointer text-gray-500 hover:text-black">View All</button>
                    </div>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                                <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
                                    <img src={`https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-4.0.3&auto=format&fit=crop&w=112&q=80`} alt="Event" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-sm group-hover:text-blue-600 transition-colors">Tech Conference 2025</h4>
                                    <p className="text-xs text-gray-500">250 Attendees • $12,500 Rev</p>
                                </div>
                                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">Active</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg">Recent Reviews</h3>
                        <button className="text-sm cursor-pointer text-gray-500 hover:text-black">View All</button>
                    </div>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-3 border border-gray-100 rounded-xl hover:border-gray-300 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                                        <span className="text-xs font-bold">John Doe</span>
                                    </div>
                                    <div className="flex text-yellow-400 text-xs">
                                        {'★'.repeat(5)}
                                    </div>
                                </div>
                                <p className="text-xs text-gray-600 line-clamp-2">"Great event! The organization was top notch and the speakers were amazing."</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};
export default DashboardOverview;
