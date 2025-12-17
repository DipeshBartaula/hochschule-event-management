import React, { useState, useEffect } from 'react';
import { FaFutbol, FaPalette, FaBriefcase, FaChevronDown, FaLaptopCode, FaCalendarAlt, FaMapMarkerAlt, FaSearch, FaMusic, FaThLarge } from 'react-icons/fa';
import { fetchCategories } from '../lib/api';
import Spinner from './dashboard/Spinner';

const iconMapping = {
    'Sports': <FaFutbol />,
    'Art': <FaPalette />,
    'Technology': <FaLaptopCode />,
    'Business': <FaBriefcase />,
    'Music': <FaMusic />,
    'Default': <FaThLarge />
};

const CategorySection = ({
    activeFilter,
    setActiveFilter,
    selectedLocation,
    setSelectedLocation,
    advancedFilters,
    setAdvancedFilters
}) => {


    const [defaultCategories, setDefaultCategories] = useState([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);
    const [nonDefaultCategories, setNonDefaultCategories] = useState([]);
    useEffect(() => {
        const getCategories = async () => {
            setIsLoadingCategories(true);
            try {
                const data = (await fetchCategories()).categories;
                if (Array.isArray(data) && data.length > 0) {
                    setDefaultCategories(
                        data
                            .filter(cat => cat.default)
                            .map(cat => ({
                                ...cat,
                                icon: iconMapping[cat.name] || iconMapping['Default'],
                            }))
                    );
                    setNonDefaultCategories(
                        data.filter(cat => !cat.default).map(cat => ({
                            ...cat
                        }))
                    );
                }
            } catch (err) {
                setDefaultCategories([]);
                setNonDefaultCategories([]);
            } finally {
                setIsLoadingCategories(false);
            }
        };
        getCategories();
    }, []);

    return (
        <section className="py-12 px-4">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-10">Explore Categories</h2>
                {isLoadingCategories ? (
                    <div className="text-center py-12 text-gray-500">
                        <Spinner size='lg' state="events" />
                    </div>) : (
                    <div className="flex flex-wrap justify-center gap-8 md:gap-12 mb-16">
                        {defaultCategories.map((cat) => (
                            <div
                                key={cat.category_id}
                                onClick={() => setActiveFilter && setActiveFilter(cat.name)}
                                className="flex flex-col items-center gap-4 group cursor-pointer"
                            >
                                <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full border flex items-center justify-center text-3xl transition-all duration-300 shadow-sm ${activeFilter === cat.name
                                    ? 'border-black text-black bg-gray-100 scale-110 shadow-md'
                                    : 'border-gray-200 text-gray-500 bg-white group-hover:border-black group-hover:text-black group-hover:scale-105'
                                    }`}>
                                    {cat.icon}
                                </div>
                                <span className={`text-sm md:text-base font-medium transition-colors ${activeFilter === cat.name ? 'text-black' : 'text-gray-500 group-hover:text-black'
                                    }`}>
                                    {cat.name}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="max-w-5xl mx-auto">
                    <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 p-4 flex flex-col lg:flex-row items-center gap-4 lg:gap-0 lg:divide-x divide-gray-100">
                        <div className="flex-1 px-4 py-2 w-full lg:w-auto flex items-center gap-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                            <div className="text-gray-400 group-hover:text-black transition-colors">
                                <FaCalendarAlt size={18} />
                            </div>
                            <div className="flex flex-col flex-1">
                                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">Date Range</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="date"
                                        value={advancedFilters?.dateRange?.start || ''}
                                        onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, dateRange: { ...prev.dateRange, start: e.target.value } }))}
                                        className="w-full bg-transparent text-xs text-gray-600 focus:outline-none cursor-pointer font-medium"
                                        placeholder="Start"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                        type="date"
                                        value={advancedFilters?.dateRange?.end || ''}
                                        onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, dateRange: { ...prev.dateRange, end: e.target.value } }))}
                                        className="w-full bg-transparent text-xs text-gray-600 focus:outline-none cursor-pointer font-medium"
                                        placeholder="End"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 px-4 py-2 w-full lg:w-auto flex items-center gap-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                            <div className="text-gray-400 group-hover:text-black transition-colors">
                                <FaMapMarkerAlt size={18} />
                            </div>
                            <div className="flex flex-col flex-1">
                                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">Location</label>
                                <input
                                    type="text"
                                    value={selectedLocation || ''}
                                    onChange={(e) => setSelectedLocation && setSelectedLocation(e.target.value)}
                                    placeholder="Any Location"
                                    className="w-full bg-transparent text-sm text-gray-600 focus:outline-none cursor-pointer font-medium"
                                />
                            </div>
                        </div>

                        <div className="flex-1 px-4 py-2 w-full lg:w-auto flex items-center gap-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                            <div className="flex flex-col flex-1 relative">
                                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">Type</label>
                                <div className="relative">
                                    <select
                                        className="w-full bg-transparent text-sm text-gray-600 focus:outline-none cursor-pointer font-medium appearance-none pr-8"
                                        value={advancedFilters?.eventType || 'All'}
                                        onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, eventType: e.target.value }))}
                                    >
                                        <option value="All">All Types</option>
                                        <option value="In-Person">In-Person</option>
                                        <option value="Online">Online</option>
                                    </select>
                                    <FaChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs" />
                                </div>
                            </div>
                        </div>

                        {nonDefaultCategories.length > 0 && (
                            <div className="flex-1 px-4 py-2 w-full lg:w-auto flex items-center gap-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                                <div className="flex flex-col flex-1 relative">
                                    <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">Other Categories</label>

                                    <div className="relative">
                                        <select
                                            className="w-full bg-transparent text-sm text-gray-600 focus:outline-none cursor-pointer font-medium appearance-none pr-8"
                                            value={activeFilter && nonDefaultCategories.some(cat => cat.name === activeFilter) ? activeFilter : ''}
                                            onChange={e => setActiveFilter && setActiveFilter(e.target.value)}
                                        >
                                            <option value="">Select Category</option>
                                            {nonDefaultCategories.map(cat => (
                                                <option key={cat.category_id} value={cat.name}>{cat.name}</option>
                                            ))}
                                        </select>
                                        <FaChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs" />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex-1 px-4 py-2 w-full lg:w-auto flex items-center gap-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                            <div className="flex flex-col flex-1">
                                <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">Price Range</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        value={advancedFilters?.priceRange?.min || ''}
                                        onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, priceRange: { ...prev.priceRange, min: e.target.value } }))}
                                        placeholder="Min"
                                        className="w-full bg-transparent text-xs text-gray-600 focus:outline-none cursor-pointer font-medium"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                        type="number"
                                        value={advancedFilters?.priceRange?.max || ''}
                                        onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, priceRange: { ...prev.priceRange, max: e.target.value } }))}
                                        placeholder="Max"
                                        className="w-full bg-transparent text-xs text-gray-600 focus:outline-none cursor-pointer font-medium"
                                    />
                                </div>
                                <div className="flex flex-col gap-1 mt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={advancedFilters?.isFree || false}
                                            onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, isFree: e.target.checked }))}
                                            className="cursor-pointer"
                                        />
                                        <span className="text-xs text-gray-600">Free only</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={advancedFilters?.hasAvailableSpots || false}
                                            onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, hasAvailableSpots: e.target.checked }))}
                                            className="cursor-pointer"
                                        />
                                        <span className="text-xs text-gray-600">Available spots</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={advancedFilters?.hasSpecialArrangements || false}
                                            onChange={(e) => setAdvancedFilters && setAdvancedFilters(prev => ({ ...prev, hasSpecialArrangements: e.target.checked }))}
                                            className="cursor-pointer"
                                        />
                                        <span className="text-xs text-gray-600">Accessible</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="p-2 w-full lg:w-auto">
                            <button className="w-full cursor-pointer lg:w-auto bg-black text-white rounded-full p-4 hover:bg-gray-800 transition-transform hover:scale-105 shadow-lg flex items-center justify-center gap-2">
                                <FaSearch />
                                <span className="lg:hidden font-bold">Search Events</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
export default CategorySection;
