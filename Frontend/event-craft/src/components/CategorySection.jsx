import React, { useState, useEffect } from 'react';
import {
    FaFutbol, FaPalette, FaBriefcase, FaChevronDown, FaLaptopCode,
    FaCalendarAlt, FaMapMarkerAlt, FaSearch, FaMusic, FaThLarge,
    FaFilm, FaTheaterMasks, FaUtensils, FaGraduationCap, FaHeart,
    FaGamepad, FaBook, FaDumbbell, FaPlane, FaMicrophone,
    FaCamera, FaWineGlass, FaShoppingBag, FaUsers, FaChild,
    FaTree, FaPaw, FaFlask, FaDollarSign, FaLightbulb
} from 'react-icons/fa';
import { fetchCategories } from '../lib/api';
import Spinner from './dashboard/Spinner';

const iconMapping = {
    // Arts & Entertainment
    'Art': <FaPalette />,
    'Arts': <FaPalette />,
    'Music': <FaMusic />,
    'Film': <FaFilm />,
    'Movies': <FaFilm />,
    'Theater': <FaTheaterMasks />,
    'Theatre': <FaTheaterMasks />,
    'Performing Arts': <FaTheaterMasks />,
    'Photography': <FaCamera />,

    // Sports & Fitness
    'Sports': <FaFutbol />,
    'Fitness': <FaDumbbell />,
    'Health': <FaHeart />,
    'Wellness': <FaHeart />,

    // Technology & Business
    'Technology': <FaLaptopCode />,
    'Tech': <FaLaptopCode />,
    'Business': <FaBriefcase />,
    'Networking': <FaUsers />,
    'Science': <FaFlask />,

    // Food & Drink
    'Food': <FaUtensils />,
    'Dining': <FaUtensils />,
    'Food & Drink': <FaUtensils />,
    'Wine': <FaWineGlass />,
    'Nightlife': <FaWineGlass />,

    // Education & Learning
    'Education': <FaGraduationCap />,
    'Learning': <FaBook />,
    'Workshop': <FaLightbulb />,
    'Seminar': <FaGraduationCap />,

    // Hobbies & Activities
    'Gaming': <FaGamepad />,
    'Games': <FaGamepad />,
    'Hobbies': <FaThLarge />,
    'Travel': <FaPlane />,
    'Shopping': <FaShoppingBag />,
    'Fashion': <FaShoppingBag />,

    // Community & Social
    'Community': <FaUsers />,
    'Social': <FaUsers />,
    'Charity': <FaHeart />,
    'Family': <FaChild />,
    'Kids': <FaChild />,

    // Nature & Animals
    'Outdoor': <FaTree />,
    'Nature': <FaTree />,
    'Pets': <FaPaw />,
    'Animals': <FaPaw />,

    // Other
    'Comedy': <FaMicrophone />,
    'Dating': <FaHeart />,
    'Finance': <FaDollarSign />,

    // Default fallback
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

    const scrollContainerRef = React.useRef(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(false);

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

    // Check scroll position to show/hide arrows
    const checkScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowLeftArrow(scrollLeft > 0);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, [defaultCategories]);

    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = 300;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
            setTimeout(checkScroll, 300);
        }
    };

    return (
        <section className="py-12 px-4">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-8">Explore Categories</h2>

                {isLoadingCategories ? (
                    <div className="flex justify-center py-8">
                        <Spinner size="lg" />
                    </div>
                ) : (
                    <div className="relative">
                        {/* Left Arrow */}
                        {showLeftArrow && (
                            <button
                                onClick={() => scroll('left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-3 shadow-lg hover:bg-gray-50 transition-all"
                                aria-label="Scroll left"
                            >
                                <FaChevronDown className="rotate-90 text-gray-700" size={20} />
                            </button>
                        )}

                        {/* Scrollable Container */}
                        <div
                            ref={scrollContainerRef}
                            onScroll={checkScroll}
                            className="flex gap-6 overflow-x-auto px-12"
                            style={{
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none',
                                WebkitOverflowScrolling: 'touch'
                            }}
                        >
                            <style>{`
                                .scrollbar-hide::-webkit-scrollbar {
                                    display: none;
                                }
                            `}</style>
                            {defaultCategories.map((cat) => (
                                <div
                                    key={cat.category_id}
                                    onClick={() => setActiveFilter && setActiveFilter(cat.name)}
                                    className="flex flex-col items-center gap-3 cursor-pointer group flex-shrink-0"
                                    style={{ minWidth: '80px' }}
                                >
                                    <div
                                        className={`rounded-full flex items-center justify-center text-2xl transition-all ${activeFilter === cat.name
                                                ? 'bg-emerald-600 text-white shadow-lg'
                                                : 'bg-white border-2 border-gray-200 text-gray-600 group-hover:border-emerald-500 group-hover:text-emerald-600'
                                            }`}
                                        style={{
                                            width: '80px',
                                            height: '80px',
                                            transform: activeFilter === cat.name ? 'scale(1.1)' : 'scale(1)'
                                        }}
                                    >
                                        {cat.icon}
                                    </div>
                                    <span className={`text-sm font-medium transition-colors text-center ${activeFilter === cat.name ? 'text-emerald-600' : 'text-gray-600 group-hover:text-emerald-600'
                                        }`}>
                                        {cat.name}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Right Arrow */}
                        {showRightArrow && (
                            <button
                                onClick={() => scroll('right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-3 shadow-lg hover:bg-gray-50 transition-all"
                                aria-label="Scroll right"
                            >
                                <FaChevronDown className="-rotate-90 text-gray-700" size={20} />
                            </button>
                        )}
                    </div>
                )}

            </div>
        </section>
    );
};
export default CategorySection;
