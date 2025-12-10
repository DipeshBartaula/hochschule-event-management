// import React, { useState } from 'react';
// import EventCard from './EventCard';
// import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
// import { useEvents } from '../context/EventContext';
// const filters = ['All', 'Popular', 'Upcoming', 'Today', 'This Weekend'];
// const EventSection = ({
//     searchQuery = '',
//     activeFilter = 'All',
//     setActiveFilter,
//     selectedDate,
//     setSelectedDate,
//     selectedCategory,
//     setSelectedCategory,
//     selectedLocation,
//     setSelectedLocation,
//     advancedFilters,
//     setAdvancedFilters
// }) => {
//     const { events, loading } = useEvents();
//     if (loading) {
//         return <div className="text-center py-10">Loading events...</div>;
//     }
//     const [internalActiveFilter, setInternalActiveFilter] = useState('All');
//     const effectiveActiveFilter = setActiveFilter ? activeFilter : internalActiveFilter;
//     const [currentIndex, setCurrentIndex] = useState(0);
//     const itemsPerPage = 3;
//     const handleFilterClick = (filter) => {
//         if (setActiveFilter) {
//             setActiveFilter(filter);
//         } else {
//             setInternalActiveFilter(filter);
//         }
//         setCurrentIndex(0);
//     };
//     const clearFilters = () => {
//         if (setSelectedDate) setSelectedDate('');
//         if (setSelectedCategory) setSelectedCategory('');
//         if (setSelectedLocation) setSelectedLocation('');
//         if (setActiveFilter) setActiveFilter('All');
//         if (setAdvancedFilters) setAdvancedFilters({
//             minPrice: '',
//             maxPrice: '',
//             eventType: 'All',
//             dateRange: { start: '', end: '' }
//         });
//         setCurrentIndex(0);
//     };
//     const categories = [...new Set(events.map(e => e.category))];
//     const locations = [...new Set(events.map(e => e.location))];
//     const filteredEvents = events.filter((event) => {
//         const matchesSearch = event.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
//             event.category.toLowerCase().includes(searchQuery.toLowerCase());
//         let matchesTabFilter = true;
//         if (effectiveActiveFilter === 'All') {
//             matchesTabFilter = true;
//         } else if (effectiveActiveFilter === 'Popular') {
//             matchesTabFilter = event.eventId % 2 === 0;
//         } else if (effectiveActiveFilter === 'Upcoming') {
//             matchesTabFilter = true;
//         } else if (effectiveActiveFilter === 'Today') {
//             matchesTabFilter = event.eventDate === '2025-10-25';
//         } else if (effectiveActiveFilter === 'This Weekend') {
//             matchesTabFilter = ['2025-10-25', '2025-10-26'].includes(event.eventDate);
//         } else {
//             matchesTabFilter = event.category === effectiveActiveFilter;
//         }
//         const matchesDate = selectedDate ? event.eventDate === selectedDate : true;
//         const matchesCategory = selectedCategory ? event.category === selectedCategory : true;
//         const matchesLocation = selectedLocation ? event.location.toLowerCase().includes(selectedLocation.toLowerCase()) : true;
//         let matchesPrice = true;
//         if (advancedFilters?.minPrice) matchesPrice = matchesPrice && (event.priceValue >= parseFloat(advancedFilters.minPrice));
//         if (advancedFilters?.maxPrice) matchesPrice = matchesPrice && (event.priceValue <= parseFloat(advancedFilters.maxPrice));
//         let matchesEventType = true;
//         if (advancedFilters?.eventType && advancedFilters.eventType !== 'All') {
//             matchesEventType = event.eventType === advancedFilters.eventType;
//         }
//         let matchesDateRange = true;
//         if (advancedFilters?.dateRange?.start) matchesDateRange = matchesDateRange && (event.eventDate >= advancedFilters.dateRange.start);
//         if (advancedFilters?.dateRange?.end) matchesDateRange = matchesDateRange && (event.eventDate <= advancedFilters.dateRange.end);
//         return matchesSearch && matchesTabFilter && matchesDate && matchesCategory && matchesLocation && matchesPrice && matchesEventType && matchesDateRange;
//     });
//     const nextSlide = () => {
//         if (currentIndex + itemsPerPage < filteredEvents.length) {
//             setCurrentIndex(currentIndex + 1);
//         }
//     };
//     const prevSlide = () => {
//         if (currentIndex > 0) {
//             setCurrentIndex(currentIndex - 1);
//         }
//     };
//     const visibleEvents = filteredEvents.slice(currentIndex, currentIndex + itemsPerPage);
//     return (
//         <section className="py-8 px-4">
//             <div className="max-w-6xl mx-auto">
//                 <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
//                     <div className="flex flex-wrap gap-4 md:gap-8">
//                         {filters.map((filter) => (
//                             <button
//                                 key={filter}
//                                 onClick={() => handleFilterClick(filter)}
//                                 className={`text-sm md:text-base font-medium transition-colors ${effectiveActiveFilter === filter
//                                     ? 'text-white bg-black px-4 py-1 rounded-full'
//                                     : 'text-gray-600 hover:text-black'
//                                     }`}
//                             >
//                                 {filter}
//                             </button>
//                         ))}
//                     </div>
//                     {(selectedDate || selectedCategory || selectedLocation || effectiveActiveFilter !== 'All') && (
//                         <button
//                             onClick={clearFilters}
//                             className="text-sm font-medium text-red-500 hover:text-red-700 underline transition-colors"
//                         >
//                             Clear Filters
//                         </button>
//                     )}
//                 </div>
//                 <div className="relative">
//                     <button
//                         onClick={prevSlide}
//                         disabled={currentIndex === 0}
//                         className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${currentIndex === 0 ? 'text-gray-300 opacity-50 cursor-not-allowed' : 'text-black hover:bg-gray-50'}`}
//                     >
//                         <FaChevronLeft size={20} />
//                     </button>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
//                         {visibleEvents.length > 0 ? (
//                             visibleEvents.map((event) => (
//                                 <EventCard key={event.id} event={event} />
//                             ))
//                         ) : (
//                             <div className="col-span-full text-center py-16 bg-gray-50 rounded-3xl border border-dashed border-gray-300">
//                                 <p className="text-gray-500 font-medium">No events found matching your criteria.</p>
//                                 <button onClick={clearFilters} className="mt-2 text-black font-bold underline">Clear all filters</button>
//                             </div>
//                         )}
//                     </div>
//                     <button
//                         onClick={nextSlide}
//                         disabled={currentIndex + itemsPerPage >= filteredEvents.length}
//                         className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${currentIndex + itemsPerPage >= filteredEvents.length ? 'text-gray-300 opacity-50 cursor-not-allowed' : 'text-black hover:bg-gray-50'}`}
//                     >
//                         <FaChevronRight size={20} />
//                     </button>
//                 </div>
//                 <div className="flex justify-center gap-2 mt-8">
//                     {filteredEvents.length > itemsPerPage && Array.from({ length: Math.ceil((filteredEvents.length - itemsPerPage) + 1) }).map((_, idx) => (
//                         <span
//                             key={idx}
//                             className={`w-2 h-2 rounded-full ${idx === currentIndex ? 'bg-black' : 'bg-gray-300'}`}
//                         ></span>
//                     ))}
//                 </div>
//             </div >
//         </section >
//     );
// };
// export default EventSection;



import React, { useState, useMemo } from 'react';
import EventCard from './EventCard';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useEvents } from '../context/EventContext';

const filters = ['All', 'Popular', 'Upcoming', 'Today', 'This Weekend'];

const EventSection = ({
    searchQuery = '',
    activeFilter = 'All',
    setActiveFilter,
    selectedDate,
    setSelectedDate,
    selectedCategory,
    setSelectedCategory,
    selectedLocation,
    setSelectedLocation,
    advancedFilters,
    setAdvancedFilters
}) => {
    // ✅ ALL HOOKS AT THE TOP - ALWAYS
    const { events, loading } = useEvents();
    const [internalActiveFilter, setInternalActiveFilter] = useState('All');
    const [currentIndex, setCurrentIndex] = useState(0);

    const effectiveActiveFilter = setActiveFilter ? activeFilter : internalActiveFilter;
    const itemsPerPage = 3;

    // Helper functions
    const getTodayDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    const getWeekendDates = () => {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 || 7;
        
        const saturday = new Date(today);
        saturday.setDate(today.getDate() + daysUntilSaturday);
        
        const sunday = new Date(saturday);
        sunday.setDate(saturday.getDate() + 1);
        
        return [
            saturday.toISOString().split('T')[0],
            sunday.toISOString().split('T')[0]
        ];
    };

    const handleFilterClick = (filter) => {
        if (setActiveFilter) {
            setActiveFilter(filter);
        } else {
            setInternalActiveFilter(filter);
        }
        setCurrentIndex(0);
    };

    const clearFilters = () => {
        if (setSelectedDate) setSelectedDate('');
        if (setSelectedCategory) setSelectedCategory('');
        if (setSelectedLocation) setSelectedLocation('');
        if (setActiveFilter) setActiveFilter('All');
        else setInternalActiveFilter('All');
        if (setAdvancedFilters) setAdvancedFilters({
            minPrice: '',
            maxPrice: '',
            eventType: 'All',
            dateRange: { start: '', end: '' }
        });
        setCurrentIndex(0);
    };

    // Memoized filtered events
    const filteredEvents = useMemo(() => {
        if (!events || events.length === 0) return [];

        return events.filter((event) => {
            // Search filter - safe access
            const matchesSearch = 
                event.eventName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                event.category?.toLowerCase().includes(searchQuery.toLowerCase());

            // Tab filter
            let matchesTabFilter = true;
            const todayDate = getTodayDate();
            const weekendDates = getWeekendDates();

            if (effectiveActiveFilter === 'All') {
                matchesTabFilter = true;
            } else if (effectiveActiveFilter === 'Popular') {
                matchesTabFilter = (event.attendees && event.attendees > 50) || event.eventId % 2 === 0;
            } else if (effectiveActiveFilter === 'Upcoming') {
                matchesTabFilter = new Date(event.eventDate) >= new Date(todayDate);
            } else if (effectiveActiveFilter === 'Today') {
                matchesTabFilter = event.eventDate === todayDate;
            } else if (effectiveActiveFilter === 'This Weekend') {
                matchesTabFilter = weekendDates.includes(event.eventDate);
            } else {
                matchesTabFilter = event.category === effectiveActiveFilter;
            }

            // Other filters
            const matchesDate = selectedDate ? event.eventDate === selectedDate : true;
            const matchesCategory = selectedCategory ? event.category === selectedCategory : true;
            const matchesLocation = selectedLocation 
                ? event.location?.toLowerCase().includes(selectedLocation.toLowerCase()) 
                : true;

            // Price filters
            let matchesPrice = true;
            if (advancedFilters?.minPrice && event.priceValue !== undefined) {
                matchesPrice = matchesPrice && (event.priceValue >= parseFloat(advancedFilters.minPrice));
            }
            if (advancedFilters?.maxPrice && event.priceValue !== undefined) {
                matchesPrice = matchesPrice && (event.priceValue <= parseFloat(advancedFilters.maxPrice));
            }

            // Event type filter
            let matchesEventType = true;
            if (advancedFilters?.eventType && advancedFilters.eventType !== 'All') {
                matchesEventType = event.eventType === advancedFilters.eventType;
            }

            // Date range filter
            let matchesDateRange = true;
            if (advancedFilters?.dateRange?.start) {
                matchesDateRange = matchesDateRange && (event.eventDate >= advancedFilters.dateRange.start);
            }
            if (advancedFilters?.dateRange?.end) {
                matchesDateRange = matchesDateRange && (event.eventDate <= advancedFilters.dateRange.end);
            }

            return matchesSearch && 
                   matchesTabFilter && 
                   matchesDate && 
                   matchesCategory && 
                   matchesLocation && 
                   matchesPrice && 
                   matchesEventType && 
                   matchesDateRange;
        });
    }, [events, searchQuery, effectiveActiveFilter, selectedDate, selectedCategory, selectedLocation, advancedFilters]);

    const nextSlide = () => {
        if (currentIndex + itemsPerPage < filteredEvents.length) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    const prevSlide = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    const visibleEvents = filteredEvents.slice(currentIndex, currentIndex + itemsPerPage);

    // ✅ NOW conditional renders AFTER all hooks
    if (loading) {
        return (
            <section className="py-16 px-4">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading events...</p>
                </div>
            </section>
        );
    }

    if (!events || events.length === 0) {
        return (
            <section className="py-16 px-4">
                <div className="max-w-6xl mx-auto text-center">
                    <p className="text-gray-500 text-lg">No events available at the moment.</p>
                </div>
            </section>
        );
    }

    return (
        <section className="py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Filter Tabs */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div className="flex flex-wrap gap-4 md:gap-8">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => handleFilterClick(filter)}
                                className={`text-sm md:text-base font-medium transition-colors ${
                                    effectiveActiveFilter === filter
                                        ? 'text-white bg-black px-4 py-1 rounded-full'
                                        : 'text-gray-600 hover:text-black'
                                }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                    
                    {(selectedDate || selectedCategory || selectedLocation || effectiveActiveFilter !== 'All') && (
                        <button
                            onClick={clearFilters}
                            className="text-sm font-medium text-red-500 hover:text-red-700 underline transition-colors"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>

                {/* Events Carousel */}
                <div className="relative">
                    <button
                        onClick={prevSlide}
                        disabled={currentIndex === 0}
                        className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${
                            currentIndex === 0 
                                ? 'text-gray-300 opacity-50 cursor-not-allowed' 
                                : 'text-black hover:bg-gray-50'
                        }`}
                        aria-label="Previous events"
                    >
                        <FaChevronLeft size={20} />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {visibleEvents.length > 0 ? (
                            visibleEvents.map((event) => (
                                <EventCard 
                                    key={event.eventId || event.id} 
                                    event={event} 
                                />
                            ))
                        ) : (
                            <div className="col-span-full text-center py-16 bg-gray-50 rounded-3xl border border-dashed border-gray-300">
                                <p className="text-gray-500 font-medium mb-2">
                                    No events found matching your criteria.
                                </p>
                                <button 
                                    onClick={clearFilters} 
                                    className="mt-2 text-black font-bold underline hover:text-gray-700"
                                >
                                    Clear all filters
                                </button>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={nextSlide}
                        disabled={currentIndex + itemsPerPage >= filteredEvents.length}
                        className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${
                            currentIndex + itemsPerPage >= filteredEvents.length 
                                ? 'text-gray-300 opacity-50 cursor-not-allowed' 
                                : 'text-black hover:bg-gray-50'
                        }`}
                        aria-label="Next events"
                    >
                        <FaChevronRight size={20} />
                    </button>
                </div>

                {/* Pagination Dots */}
                {filteredEvents.length > itemsPerPage && (
                    <div className="flex justify-center gap-2 mt-8">
                        {Array.from({ 
                            length: Math.max(0, Math.ceil(filteredEvents.length / itemsPerPage))
                        }).map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`transition-all rounded-full ${
                                    idx === currentIndex 
                                        ? 'bg-black w-8 h-2' 
                                        : 'bg-gray-300 w-2 h-2 hover:bg-gray-400'
                                }`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default EventSection;
