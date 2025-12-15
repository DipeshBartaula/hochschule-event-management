import React, { useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import CategorySection from '../components/CategorySection';
import EventSection from '../components/EventSection';
import LatestEvents from '../components/LatestEvents';
const LandingPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');
    const [advancedFilters, setAdvancedFilters] = useState({
        minPrice: '',
        maxPrice: '',
        eventType: 'All',
        dateRange: { start: '', end: '' }
    });
    const eventsRef = useRef(null);
    const scrollToEvents = () => {
        if (eventsRef.current) {
            eventsRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <div className="flex flex-col h-full overflow-y-auto font-sans text-gray-900 bg-gray-50">
            <Navbar setSearchQuery={setSearchQuery} onSearchSubmit={scrollToEvents} showBrand={true}/>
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
