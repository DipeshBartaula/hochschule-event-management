import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import { useAuth } from '../context/AuthProvider';
import { getSidebarItems } from '../config/sidebarConfig';
import {
    FaCalendarAlt, FaMapMarkerAlt, FaSearch, FaChevronDown,
    FaDollarSign, FaFilter, FaLayerGroup, FaTags, FaCheck
} from 'react-icons/fa';
import { searchAndFilterEvents } from '../lib/api';
import EventCard from '../components/EventCard';
import Spinner from '../components/dashboard/Spinner';
import { fetchCategories } from '../lib/api';

const AdvancedSearch = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);
    const [activeView, setActiveView] = useState('search');

    const [advancedFilters, setAdvancedFilters] = useState({
        dateRange: { start: '', end: '' },
        priceRange: { min: '', max: '' },
        eventType: 'All',
        isFree: false,
        hasAvailableSpots: false,
        hasSpecialArrangements: false,
    });

    const [events, setEvents] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const sidebarItems = getSidebarItems(user);
    const isParticipant = user?.role === 'Participant';

    // Load categories
    useEffect(() => {
        const loadCategories = async () => {
            setIsLoadingCategories(true);
            try {
                const data = await fetchCategories();
                setCategories(data.categories || []);
            } catch (err) {
                console.error('Error loading categories:', err);
            } finally {
                setIsLoadingCategories(false);
            }
        };
        loadCategories();
    }, []);

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            handleSearch();
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [
        searchQuery,
        selectedLocation,
        selectedCategory,
        advancedFilters
    ]);

    const handleSearch = async () => {
        setIsSearching(true);
        setHasSearched(true);
        try {
            const params = {
                q: searchQuery || undefined,
                category: selectedCategory || undefined,
                location: selectedLocation || undefined,
                dateStart: advancedFilters.dateRange.start || undefined,
                dateEnd: advancedFilters.dateRange.end || undefined,
                eventType: advancedFilters.eventType !== 'All' ? advancedFilters.eventType : undefined,
                priceMin: advancedFilters.priceRange.min ? Number(advancedFilters.priceRange.min) : undefined,
                priceMax: advancedFilters.priceRange.max ? Number(advancedFilters.priceRange.max) : undefined,
                isFree: advancedFilters.isFree || undefined,
                hasAvailableSpots: advancedFilters.hasAvailableSpots || undefined,
                hasSpecialArrangements: advancedFilters.hasSpecialArrangements || undefined,
                limit: 100,
            };

            const results = await searchAndFilterEvents(params);
            setEvents(results.events || []);
        } catch (err) {
            console.error('Error searching events:', err);
            setEvents([]);
        } finally {
            setIsSearching(false);
        }
    };

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedLocation('');
        setSelectedCategory('');
        setAdvancedFilters({
            dateRange: { start: '', end: '' },
            priceRange: { min: '', max: '' },
            eventType: 'All',
            isFree: false,
            hasAvailableSpots: false,
            hasSpecialArrangements: false,
        });
        // State update triggers the effect, no need to call handleSearch
    };

    // Filter Tag Component
    const FilterTag = ({ label, active, onClick }) => (
        <button
            onClick={onClick}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm ${active
                ? 'bg-emerald-600 text-white shadow-emerald-200'
                : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
        >
            {label}
        </button>
    );

    const handleSidebarNavigation = (viewId) => {
        const item = sidebarItems.find((i) => i.id === viewId);
        if (item?.path) {
            navigate(item.path);
            return;
        }

        if (!user) {
            navigate('/');
            return;
        }

        const userRole = user.role;

        switch (userRole) {
            case 'Admin':
                navigate('/admin-dashboard', { state: { activeView: viewId } });
                break;
            case 'EventOwner':
                navigate('/organizer-dashboard', { state: { activeView: viewId } });
                break;
            case 'Participant':
                navigate('/user-dashboard', { state: { activeView: viewId } });
                break;
            default:
                navigate('/');
                break;
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50/50">
            {isParticipant && (
                <Sidebar
                    activeView={activeView}
                    setActiveView={handleSidebarNavigation}
                    menuItems={sidebarItems}
                />
            )}

            <div className="flex flex-col flex-1 h-screen overflow-hidden">
                {isParticipant ? (
                    <DashboardHeader user={user} />
                ) : (
                    <Navbar setSearchQuery={setSearchQuery} showBrand={true} />
                )}

                <main className="flex-1 overflow-y-auto py-12 px-4 w-full">
                    <div className="max-w-7xl mx-auto h-full">

                        {/* Header */}
                        <div className="text-center mb-12">
                            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-800">
                                Find Your Next Experience
                            </h1>
                            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                                Discover events that match your style, schedule, and budget with our advanced filtering tools.
                            </p>
                        </div>

                        <div className="flex flex-col lg:flex-row gap-8 items-start">

                            {/* Filters Sidebar/Panel */}
                            <div className="w-full lg:w-1/3 xl:w-1/4">
                                <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sticky top-24">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                            <FaFilter className="text-emerald-600" />
                                            Filters
                                        </h2>
                                        <button
                                            onClick={clearFilters}
                                            className="text-sm text-gray-400 hover:text-red-500 transition-colors font-medium"
                                        >
                                            Reset All
                                        </button>
                                    </div>

                                    <div className="space-y-6">
                                        {/* Keywords */}
                                        <div className="relative group">
                                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Keywords..."
                                                className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-2xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:bg-white transition-all shadow-sm"
                                            />
                                        </div>

                                        {/* Location */}
                                        <div className="relative group">
                                            <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                type="text"
                                                value={selectedLocation}
                                                onChange={(e) => setSelectedLocation(e.target.value)}
                                                placeholder="City or Venue"
                                                className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-2xl text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:bg-white transition-all shadow-sm"
                                            />
                                        </div>

                                        {/* Category */}
                                        <div className="relative group">
                                            <FaLayerGroup className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors z-10" />
                                            <select
                                                value={selectedCategory}
                                                onChange={(e) => setSelectedCategory(e.target.value)}
                                                className="w-full pl-11 pr-10 py-3 bg-gray-50 rounded-2xl text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:bg-white transition-all shadow-sm cursor-pointer"
                                            >
                                                <option value="">All Categories</option>
                                                {categories.map((cat) => (
                                                    <option key={cat.category_id} value={cat.name}>{cat.name}</option>
                                                ))}
                                            </select>
                                            <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
                                        </div>

                                        {/* Date range */}
                                        <div className="space-y-3">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Date</label>
                                            <div className="flex gap-2">
                                                <div className="relative w-1/2">
                                                    <input
                                                        type="date"
                                                        value={advancedFilters.dateRange.start}
                                                        onChange={(e) => setAdvancedFilters(prev => ({ ...prev, dateRange: { ...prev.dateRange, start: e.target.value } }))}
                                                        className="w-full px-3 py-2 bg-gray-50 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-100 shadow-sm min-w-0"
                                                    />
                                                </div>
                                                <div className="relative w-1/2">
                                                    <input
                                                        type="date"
                                                        value={advancedFilters.dateRange.end}
                                                        onChange={(e) => setAdvancedFilters(prev => ({ ...prev, dateRange: { ...prev.dateRange, end: e.target.value } }))}
                                                        className="w-full px-3 py-2 bg-gray-50 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-100 shadow-sm min-w-0"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Price & Type */}
                                        <div className="space-y-3">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Price & Type</label>
                                            <div className="flex gap-2">
                                                <div className="relative flex-1 group">
                                                    <FaDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                                                    <input
                                                        type="number"
                                                        value={advancedFilters.priceRange.max}
                                                        onChange={(e) => setAdvancedFilters(prev => ({ ...prev, priceRange: { ...prev.priceRange, max: e.target.value } }))}
                                                        placeholder="Max Price"
                                                        className="w-full pl-8 pr-3 py-2 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 shadow-sm"
                                                    />
                                                </div>
                                                <div className="relative flex-1">
                                                    <select
                                                        value={advancedFilters.eventType}
                                                        onChange={(e) => setAdvancedFilters(prev => ({ ...prev, eventType: e.target.value }))}
                                                        className="w-full px-3 py-2 bg-gray-50 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-100 shadow-sm appearance-none cursor-pointer"
                                                    >
                                                        <option value="All">Any Type</option>
                                                        <option value="In-Person">In-Person</option>
                                                        <option value="Online">Online</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Tags */}
                                        <div className="flex flex-wrap gap-2 pt-2 pb-6">
                                            <FilterTag
                                                label="Free"
                                                active={advancedFilters.isFree}
                                                onClick={() => setAdvancedFilters(prev => ({ ...prev, isFree: !prev.isFree }))}
                                            />
                                            <FilterTag
                                                label="Available"
                                                active={advancedFilters.hasAvailableSpots}
                                                onClick={() => setAdvancedFilters(prev => ({ ...prev, hasAvailableSpots: !prev.hasAvailableSpots }))}
                                            />
                                            <FilterTag
                                                label="Accessible"
                                                active={advancedFilters.hasSpecialArrangements}
                                                onClick={() => setAdvancedFilters(prev => ({ ...prev, hasSpecialArrangements: !prev.hasSpecialArrangements }))}
                                            />
                                        </div>

                                        {/* Spinner for searching state feedback where button used to be */}
                                        {isSearching && (
                                            <div className="flex items-center justify-center gap-2 text-emerald-600 text-sm font-medium animate-pulse">
                                                <Spinner size="sm" />
                                                Updating results...
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Search Results Area */}
                            <div className="flex-1">
                                {!hasSearched && events.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-dashed border-2 border-gray-100 min-h-[400px]">
                                        <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mb-6 text-emerald-200">
                                            <FaSearch size={40} />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Ready to explore?</h3>
                                        <p className="text-gray-500 max-w-md">
                                            Use the filters on the left to narrow down your search and find exactly what you're looking for.
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="flex items-center justify-between mb-6 px-2">
                                            <h2 className="text-2xl font-bold text-gray-800">
                                                Results <span className="text-gray-400 text-lg font-normal ml-2">({events.length} found)</span>
                                            </h2>
                                            {/* Sort dropdown could go here */}
                                        </div>

                                        {isSearching ? (
                                            <div className="col-span-full flex justify-center py-20">
                                                <Spinner size="lg" state="events" />
                                            </div>
                                        ) : events.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                                                {events.map((event) => (
                                                    <EventCard key={event.eventId} event={event} />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm">
                                                <div className="text-6xl mb-4">🔍</div>
                                                <h3 className="text-xl font-bold text-gray-800 mb-2">No events found</h3>
                                                <p className="text-gray-500">Try adjusting your category or location filters.</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdvancedSearch;
