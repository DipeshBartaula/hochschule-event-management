import React from 'react';
import { FaPlusCircle } from 'react-icons/fa';
import EventCard from '../EventCard';

import Pagination from '../admin/Pagination';

const OrganizerEvents = ({
    events,
    onCreateClick,
    onEditClick,
    onDeleteClick,
    statusFilter,
    setStatusFilter,
    currentPage,
    totalPages,
    onPageChange,
    searchTerm,
    onSearchChange
}) => {

    return (
        <>
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">My Events</h2>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 md:gap-4">
                    {/* Search Input - Mobile */}
                    <div className="relative md:hidden">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search events..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                    </div>

                    {/* Search Input - Desktop */}
                    <div className="relative hidden md:block">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search events..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                            className="bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent min-w-[200px]"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value || '')}
                            className="flex-1 sm:flex-none bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/5 cursor-pointer hover:bg-gray-50 transition-colors appearance-none min-w-[120px] sm:min-w-[140px]"
                            style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23131313%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right .7em top 50%', backgroundSize: '.65em auto', paddingRight: '2.5em' }}
                        >
                            <option value="">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="ChangesRequested">Changes Requested</option>
                            <option value="Ended">Ended</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                            onClick={onCreateClick}
                            className="whitespace-nowrap bg-black hover:bg-gray-800 text-white px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                        >
                            <FaPlusCircle className="text-emerald-400" /> <span className="hidden sm:inline">Create</span> New
                        </button>
                    </div>
                </div>
            </div>

            {events.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)]">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-300">
                        <FaPlusCircle size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No events found</h3>
                    <p className="text-gray-500 font-medium mb-6 max-w-sm text-center">
                        It looks like you haven't created any events with this status yet.
                    </p>
                    <button
                        onClick={onCreateClick}
                        className="text-emerald-600 font-bold hover:text-emerald-700 hover:underline"
                    >
                        Create your first event
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {events.map((event) => (
                            <div key={event.eventId} className="h-full">
                                <EventCard
                                    event={event}
                                    organizerMode={true}
                                    onEdit={onEditClick}
                                    onDelete={onDeleteClick}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pb-8">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                            pageSize={9}
                            totalItems={totalPages * 9} // Approximation if totalItems not passed, or we assume pagination handles showing standard ranges
                        />
                    </div>
                </>
            )}
        </>
    );
};
export default OrganizerEvents;
