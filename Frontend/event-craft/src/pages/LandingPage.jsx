import React, { useRef, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import CategorySection from '../components/CategorySection';
import EventSection from '../components/EventSection';
import LatestEvents from '../components/LatestEvents';
const LandingPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [activeFilter, setActiveFilter] = useState(searchParams.get('category') || 'All');

    useEffect(() => {
        const params = {};
        if (activeFilter && activeFilter !== 'All') params.category = activeFilter;
        if (searchQuery) params.q = searchQuery;
        setSearchParams(params);
    }, [activeFilter, searchQuery, setSearchParams]);
    const [advancedFilters, setAdvancedFilters] = useState({
        dateRange: { start: '', end: '' },
        priceRange: { min: '', max: '' },
        isFree: false,
        hasAvailableSpots: false,
        hasSpecialArrangements: false,
    });
    const eventsRef = useRef(null);
    const scrollToEvents = () => {
        if (eventsRef.current) {
            eventsRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <div className="flex flex-col h-full overflow-y-auto font-sans text-gray-900 bg-gray-50">
            <Navbar setSearchQuery={setSearchQuery} onSearchSubmit={scrollToEvents} showBrand={true} />
            <main className="flex-1">
                <Banner onDiscoverEvents={scrollToEvents} />
                <CategorySection
                    activeFilter={activeFilter}
                    setActiveFilter={setActiveFilter}
                    selectedLocation={selectedLocation}
                    setSelectedLocation={setSelectedLocation}
                    advancedFilters={advancedFilters}
                    setAdvancedFilters={setAdvancedFilters}
                />
                <div
                    ref={eventsRef}>
                    <EventSection
                        searchQuery={searchQuery}
                        activeFilter={activeFilter}
                        setActiveFilter={setActiveFilter}
                        selectedLocation={selectedLocation}
                        setSelectedLocation={setSelectedLocation}
                        advancedFilters={advancedFilters}
                        setAdvancedFilters={setAdvancedFilters}
                    />
                </div>
                <LatestEvents />
            </main>
        </div>
    );
};
export default LandingPage;
