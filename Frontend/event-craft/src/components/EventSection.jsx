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
//     const { events } = useEvents();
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
//                         className={`absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${currentIndex === 0 ? 'text-gray-300 opacity-50 cursor-not-allowed' : 'text-black hover:bg-gray-50'}`}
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
//                                 <button onClick={clearFilters} className="mt-2 cursor-pointer text-black font-bold underline">Clear all filters</button>
//                             </div>
//                         )}
//                     </div>
//                     <button
//                         onClick={nextSlide}
//                         disabled={currentIndex + itemsPerPage >= filteredEvents.length}
//                         className={`absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${currentIndex + itemsPerPage >= filteredEvents.length ? 'text-gray-300 opacity-50 cursor-not-allowed' : 'text-black hover:bg-gray-50'}`}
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


import React, { useState } from 'react';
import EventCard from './EventCard';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useEvents } from '../context/EventContext';
import Spinner from './dashboard/Spinner';

import apiService from '../services/api';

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
    const { events, isLoadingEvents } = useEvents(); // Add isLoadingEvents
    const [internalActiveFilter, setInternalActiveFilter] = useState('All');
    const effectiveActiveFilter = setActiveFilter ? activeFilter : internalActiveFilter;
    const [currentIndex, setCurrentIndex] = useState(0);
    const itemsPerPage = 3;

    // State for API-driven events and category mapping
    const [displayedEvents, setDisplayedEvents] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [categoriesMap, setCategoriesMap] = useState({});

    // 1. Fetch Filter Options (Categories)
    React.useEffect(() => {
        const loadOptions = async () => {
            const data = await apiService.getFilterOptions();
            // Map category name -> id
            // data.categories = [{ categoryId: 1, categoryName: 'Sports' }, ...]
            if (data && data.categories) {
                const map = {};
                data.categories.forEach(c => {
                    map[c.categoryName] = c.categoryId;
                });
                setCategoriesMap(map);
            }
        };
        loadOptions();
    }, []);

    // 2. Fetch Events (Search or Filter)
    React.useEffect(() => {
        const fetchEvents = async () => {
            setIsSearching(true);
            try {
                if (searchQuery && searchQuery.trim().length > 0) {
                    // Text Search API
                    console.log("Searching with query:", searchQuery);
                    const results = await apiService.searchEvents(searchQuery);

                    // If API search returns no results, fall back to client-side search
                    if (results.length === 0) {
                        console.log("API search returned no results, using client-side fallback");
                        const allEvents = await apiService.getEvents();
                        const filtered = allEvents.filter(event =>
                            event.eventName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            event.eventDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            event.location?.toLowerCase().includes(searchQuery.toLowerCase())
                        );
                        setDisplayedEvents(filtered);
                    } else {
                        setDisplayedEvents(results);
                    }
                } else {
                    // Filter API
                    const apiFilters = {};

                    // Map category name to ID
                    if (selectedCategory && categoriesMap[selectedCategory]) {
                        apiFilters.categories = String(categoriesMap[selectedCategory]);
                    }

                    // Map tab selection to category if applicable
                    if (effectiveActiveFilter !== 'All' &&
                        !['Popular', 'Upcoming', 'Today', 'This Weekend'].includes(effectiveActiveFilter)) {
                        if (categoriesMap[effectiveActiveFilter]) {
                            // If a tab is selected and it matches a category ID, use it
                            apiFilters.categories = String(categoriesMap[effectiveActiveFilter]);
                        }
                    }

                    if (selectedLocation) apiFilters.location = selectedLocation;
                    if (advancedFilters?.dateRange?.start) apiFilters.startDate = advancedFilters.dateRange.start;
                    if (advancedFilters?.dateRange?.end) apiFilters.endDate = advancedFilters.dateRange.end;
                    if (advancedFilters?.eventType && advancedFilters.eventType !== 'All') apiFilters.eventType = advancedFilters.eventType;

                    console.log("Fetching filtered events with params:", apiFilters);
                    const results = await apiService.getFilteredEvents(apiFilters);
                    setDisplayedEvents(results);
                }
            } catch (err) {
                console.error("Error loading events in EventSection", err);
            } finally {
                setIsSearching(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchEvents();
        }, 300); // debounce
        return () => clearTimeout(timeoutId);

    }, [searchQuery, effectiveActiveFilter, selectedCategory, selectedLocation, advancedFilters, categoriesMap]);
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
        if (setAdvancedFilters) setAdvancedFilters({
            eventType: 'All',
            dateRange: { start: '', end: '' }
        });
        setCurrentIndex(0);
    };
    const categories = [...new Set(events.map(e => e.category))];
    const locations = [...new Set(events.map(e => e.location))];
    // Client-side filtering wrapper (Hybrid)
    const filteredEvents = displayedEvents.filter((event) => {

        if (searchQuery && searchQuery.trim().length > 0) {
            // Fallback to full client-side filtering logic for Search Results
            const matchesDate = selectedDate ? event.eventDate === selectedDate : true;
            const matchesCategory = selectedCategory ? event.category === selectedCategory : true;
            const matchesLocation = selectedLocation ? event.location.toLowerCase().includes(selectedLocation.toLowerCase()) : true;

            let matchesTabFilter = true;
            if (effectiveActiveFilter !== 'All') {
                if (effectiveActiveFilter === 'Popular') matchesTabFilter = event.eventId % 2 === 0;
                else if (effectiveActiveFilter === 'Upcoming') matchesTabFilter = true;
                else if (effectiveActiveFilter === 'Today') matchesTabFilter = event.eventDate === '2025-10-25';
                else if (effectiveActiveFilter === 'This Weekend') matchesTabFilter = ['2025-10-25', '2025-10-26'].includes(event.eventDate);
                else matchesTabFilter = event.category === effectiveActiveFilter;
            }

            // Note: Price filter removed as requested
            let matchesEventType = true;
            if (advancedFilters?.eventType && advancedFilters.eventType !== 'All') {
                matchesEventType = event.eventType === advancedFilters.eventType;
            }

            let matchesDateRange = true;
            if (advancedFilters?.dateRange?.start) matchesDateRange = matchesDateRange && (event.eventDate >= advancedFilters.dateRange.start);
            if (advancedFilters?.dateRange?.end) matchesDateRange = matchesDateRange && (event.eventDate <= advancedFilters.dateRange.end);

            return matchesDate && matchesCategory && matchesLocation && matchesTabFilter && matchesEventType && matchesDateRange;
        }

        // If NOT searching (using Filter API), simply return the event provided by backend
        // Use client-side logic only for tabs like 'Popular' if needed, but for now we trust backend generally
        // except for static tabs that backend might not handle yet or specific ID logic
        let matchesTabFilter = true;
        if (effectiveActiveFilter === 'Popular') {
            matchesTabFilter = event.eventId % 2 === 0;
        } else if (effectiveActiveFilter === 'Today') {
            matchesTabFilter = event.eventDate === '2025-10-25';
        } else if (effectiveActiveFilter === 'This Weekend') {
            matchesTabFilter = ['2025-10-25', '2025-10-26'].includes(event.eventDate);
        }

        return matchesTabFilter;
    });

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

    return (
        <section className="py-8 px-4">
            <div className="max-w-6xl mx-auto">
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

                {/* Show spinner while loading, otherwise show events */}
                {isLoadingEvents ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div
                            className="text-center py-12 text-gray-500"
                        >
                            <Spinner size='lg' state="events"/>
                        </div>
                        
                    </div>
                ) : (
                    <>
                        <div className="relative">
                            <button
                                onClick={prevSlide}
                                disabled={currentIndex === 0}
                                className={`absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${
                                    currentIndex === 0 ? 'text-gray-300 opacity-50 cursor-not-allowed' : 'text-black hover:bg-gray-50'
                                }`}
                            >
                                <FaChevronLeft size={20} />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                                {visibleEvents.length > 0 ? (
                                    visibleEvents.map((event) => (
                                        <EventCard key={event.eventId} event={event} />
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-16 bg-gray-50 rounded-3xl border border-dashed border-gray-300">
                                        <p className="text-gray-500 font-medium">No events found matching your criteria.</p>
                                        <button onClick={clearFilters} className="mt-2 cursor-pointer text-black font-bold underline">
                                            Clear all filters
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={nextSlide}
                                disabled={currentIndex + itemsPerPage >= filteredEvents.length}
                                className={`absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 p-3 rounded-full border border-gray-300 bg-white shadow-md transition-all ${
                                    currentIndex + itemsPerPage >= filteredEvents.length ? 'text-gray-300 opacity-50 cursor-not-allowed' : 'text-black hover:bg-gray-50'
                                }`}
                            >
                                <FaChevronRight size={20} />
                            </button>
                        </div>

                        <div className="flex justify-center gap-2 mt-8">
                            {filteredEvents.length > itemsPerPage && Array.from({ length: Math.ceil((filteredEvents.length - itemsPerPage) + 1) }).map((_, idx) => (
                                <span
                                    key={idx}
                                    className={`w-2 h-2 rounded-full ${idx === currentIndex ? 'bg-black' : 'bg-gray-300'}`}
                                ></span>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
};

export default EventSection;
