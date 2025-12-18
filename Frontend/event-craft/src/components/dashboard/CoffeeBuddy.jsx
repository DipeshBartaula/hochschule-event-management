import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCoffee, FaComments, FaUserPlus, FaTimes, FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt } from 'react-icons/fa';

const CoffeeBuddy = () => {
    const navigate = useNavigate();

    const buddies = [
        {
            id: 1,
            name: "Alex",
            bio: "Shared Football, Hiking",
            avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
        },
        {
            id: 2,
            name: "Sara",
            bio: "Shared Art, Music",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
        },
        {
            id: 3,
            name: "Dry",
            bio: "Shared Tech, AI",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
        }
    ];


    const matchingInterests = [
        {
            id: 4,
            name: "Alex M.",
            role: "Student • CS",
            avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
            match: "95%",
            date: "13 NOV",
            time: "10:00 AM",
            event: "Football Match",
            location: "Fulda Sports..."
        },
        {
            id: 5,
            name: "Sarah L.",
            role: "Student • Design",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
            match: "88%",
            date: "15 NOV",
            time: "14:00 PM",
            event: "Art Exhibition",
            location: "City Gallery"
        },
        {
            id: 6,
            name: "David K.",
            role: "Alumni • Tech",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
            match: "92%",
            date: "18 NOV",
            time: "09:00 AM",
            event: "Tech Meetup",
            location: "Innovation Hub"
        }
    ];



    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-900">Coffee Buddies</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-8 min-h-[500px]">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                <FaCoffee />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Your Coffee Buddies</h3>
                        </div>

                        <div className="space-y-4">
                            {buddies.map((buddy) => (
                                <div key={buddy.id} className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 flex items-center justify-between group cursor-pointer border border-transparent hover:border-emerald-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 ring-2 ring-white shadow-sm group-hover:scale-105 transition-transform">
                                            <img src={buddy.avatar} alt={buddy.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg text-gray-900 group-hover:text-emerald-700 transition-colors">{buddy.name}</h4>
                                            <p className="text-sm text-gray-500 font-medium">{buddy.bio}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => navigate('/user-dashboard?tab=inbox')}
                                        className="px-5 py-2.5 bg-gray-50 text-gray-700 font-bold rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition-all flex items-center gap-2 text-sm shadow-sm hover:shadow-md"
                                    >
                                        <FaComments /> <span className="hidden sm:inline">Chat</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>


                <div className="lg:col-span-1">
                    <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <FaUserPlus className="text-emerald-500" />
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Suggested Matches</h3>
                        </div>

                        <div className="space-y-6">
                            {matchingInterests.map((match) => (
                                <div key={match.id} className="bg-gray-50/50 rounded-3xl p-5 hover:bg-white hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 group border border-transparent hover:border-emerald-100">

                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-full overflow-hidden bg-white shadow-sm ring-2 ring-white">
                                                <img src={match.avatar} alt={match.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 leading-tight group-hover:text-emerald-700 transition-colors">{match.name}</h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold shadow-sm">{match.match} Match</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button className="w-8 h-8 rounded-full bg-white text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 flex items-center justify-center transition-all shadow-sm hover:shadow">
                                            <FaUserPlus size={12} />
                                        </button>
                                    </div>


                                    <div className="h-px bg-gray-100 w-full mb-4 group-hover:bg-emerald-50/50 transition-colors"></div>


                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <FaCalendarAlt className="text-gray-400 shrink-0" />
                                            <span className="font-medium">{match.date} • {match.time}</span>
                                        </div>

                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <FaTicketAlt className="text-gray-400 shrink-0" />
                                            <span className="font-bold text-gray-700 bg-white px-2 py-0.5 rounded-md shadow-sm border border-gray-100 group-hover:border-emerald-100 group-hover:text-emerald-700 transition-colors truncate max-w-[150px]">
                                                {match.event}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <FaMapMarkerAlt className="text-gray-400 shrink-0" />
                                            <span className="truncate">{match.location}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoffeeBuddy;
