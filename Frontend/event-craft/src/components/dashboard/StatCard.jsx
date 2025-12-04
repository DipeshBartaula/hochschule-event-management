import React from 'react';

const StatCard = ({ label, value, trend, positive }) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
        <p className="text-sm text-gray-500 font-medium mb-1">{label}</p>
        <h3 className="text-3xl font-bold mb-2">{value}</h3>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {trend}
        </span>
    </div>
);

export default StatCard;
