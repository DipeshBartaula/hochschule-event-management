import React, { useState } from 'react';
import { FaCoffee, FaComments, FaUserPlus, FaTimes } from 'react-icons/fa';

const CoffeeBuddy = () => {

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
        <div className="space-y-6">
            <h2 className="text-2xl font-bold mb-6">Coffee Buddies</h2>



            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-h-[500px]">
                        <h3 className="text-lg font-medium text-gray-500 mb-6">Your Coffee Buddies</h3>

                        <div className="space-y-4">
                            {buddies.map((buddy) => (
                                <div key={buddy.id} className="border border-gray-300 rounded-xl p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                                            <img src={buddy.avatar} alt={buddy.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">{buddy.name}</h4>
                                            <p className="text-xs text-gray-500">{buddy.bio}</p>
                                        </div>
                                    </div>
                                    <button className="px-6 py-1.5 border border-gray-400 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
                                        Chat...
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>


                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <h3 className="text-sm font-bold text-gray-500 mb-6 uppercase tracking-wide">Upcoming Matching Interests</h3>

                        <div className="space-y-6">
                            {matchingInterests.map((match) => (
                                <div key={match.id} className="border border-gray-300 rounded-xl p-4 bg-white hover:border-indigo-300 hover:shadow-sm transition-all group">

                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200">
                                                <img src={match.avatar} alt={match.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 leading-tight">{match.name}</h4>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-bold">{match.match}</span>
                                                    <span className="text-[10px] text-gray-500">{match.role.split('•')[1]?.trim() || 'Student'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button className="px-3 py-1.5 text-xs bg-white border border-gray-300 text-gray-700 font-bold rounded hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all">
                                            Connect
                                        </button>
                                    </div>


                                    <div className="h-px bg-gray-100 w-full mb-3"></div>


                                    <div className="space-y-2 text-xs">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <span className="font-bold text-gray-400 uppercase tracking-tighter w-10">Date</span>
                                            <span className="font-semibold">{match.date} <span className="text-gray-300 mx-1">|</span> {match.time}</span>
                                        </div>

                                        <div className="flex items-center gap-2 group/event cursor-pointer">
                                            <span className="font-bold text-gray-400 uppercase tracking-tighter w-10">Event</span>
                                            <div className="flex-1 bg-indigo-50 border border-indigo-100 rounded px-2 py-1 text-indigo-800 font-bold truncate group-hover/event:bg-indigo-100 transition-colors">
                                                {match.event}
                                                <span className="ml-1 opacity-0 group-hover/event:opacity-100 transition-opacity">↗</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-gray-600">
                                            <span className="font-bold text-gray-400 uppercase tracking-tighter w-10">Loc</span>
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
