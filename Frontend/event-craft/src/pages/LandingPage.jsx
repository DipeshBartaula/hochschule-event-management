import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import CategorySection from '../components/CategorySection';
import EventSection from '../components/EventSection';
import LatestEvents from '../components/LatestEvents';
import { FaSearch } from 'react-icons/fa';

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
            <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} onSearchSubmit={scrollToEvents} showBrand={true} />
            <main className="flex-1">
                <Banner onDiscoverEvents={scrollToEvents} />

                {/* Simple Advanced Search CTA */}
                <div ref={eventsRef} className="max-w-4xl mx-auto mt-12">
                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-8 text-center border border-emerald-100">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Looking for something specific?</h3>
                        <p className="text-gray-600 mb-6">Use our advanced search to find events by date, location, price, and more</p>
                        <Link
                            to="/search"
                            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-8 py-4 rounded-full font-bold hover:bg-emerald-700 transition-all hover:scale-105 shadow-lg"
                        >
                            <FaSearch />
                            Advanced Search
                        </Link>
                    </div>
                </div>

                <CategorySection
                    activeFilter={activeFilter}
                    setActiveFilter={setActiveFilter}
                    selectedLocation={selectedLocation}
                    setSelectedLocation={setSelectedLocation}
                    advancedFilters={advancedFilters}
                    setAdvancedFilters={setAdvancedFilters}
                />
                <div>
                    <EventSection
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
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
