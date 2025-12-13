// import React from 'react';
// import { Link } from 'react-router-dom';
// import { FaHome, FaCalendarAlt, FaPlusCircle, FaChartBar, FaComments, FaArrowRight } from 'react-icons/fa';
// import Logo from "../../assets/logo-new.png";
// import { useAuth } from '../../context/AuthProvider';


// const Sidebar = ({ activeView, setActiveView, menuItems = [] }) => {
//     // Default items if none provided (fallback or empty)
//     const items = menuItems.length > 0 ? menuItems : [];
//     const {logout} = useAuth();


//     const handleLogout = () => {
//         // close menus then logout
//         try {
//         logout();
//         } catch (err) {
//         // fallback: navigate to login anyway
//         console.error("logout error", err);
//         navigate("/login", { replace: true });
//         }
//     };
//     return (
//         <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
//             <div className="p-4 border-b border-gray-100">
//                 {/* <h1 className="text-2xl font-bold tracking-tight">EventCraft</h1> */}
//                 <a href="/" className="cursor-pointer"><img src={Logo} alt="EventCraft Logo" className="w-[70%] h-12 block" /></a>
//             </div>

//             <nav className="flex-1 py-6">
//                 <ul className="space-y-1">
//                     {items.map((item) => (
//                         <li key={item.id}>
//                             {item.path ? (
//                                 <Link
//                                     to={item.path}
//                                     className="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 border-transparent text-gray-500 hover:text-black hover:bg-gray-50"
//                                 >
//                                     <span className="text-lg">{item.icon}</span>
//                                     {item.label}
//                                 </Link>
//                             ) : (
//                                 <button
//                                     onClick={() => setActiveView(item.id)}
//                                     className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${activeView === item.id
//                                         ? 'border-black text-black bg-gray-50'
//                                         : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
//                                         }`}
//                                 >
//                                     <span className="text-lg">{item.icon}</span>
//                                     {item.label}
//                                 </button>
//                             )}
//                         </li>
//                     ))}
//                 </ul>
//             </nav>

//             <div className="mt-auto">
//   <button
//     onClick={handleLogout}
//     className="flex items-center gap-3 text-gray-600 hover:text-black font-medium px-6 py-4 transition-colors group border-t border-gray-100 w-full text-left"
//   >
//     Log Out
//     <FaArrowRight className="text-sm group-hover:translate-x-1 transition-transform ml-auto" />
//   </button>
// </div>
//         </aside>
//     );
// };

// export default Sidebar;
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowRight, FaTimes } from 'react-icons/fa'; // Added FaTimes
import Logo from "../../assets/logo-new.png";
import { useAuth } from '../../context/AuthProvider';

const Sidebar = ({ activeView, setActiveView, menuItems = [], isOpen, onClose }) => {
    const items = menuItems.length > 0 ? menuItems : [];
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        try {
            logout();
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Logout error:", err);
            navigate("/login", { replace: true });
        }
    };

    const handleMenuClick = (item) => {
        if (!item.path) {
            setActiveView(item.id);
        }
    };

    return (
        <>
            {/* Mobile Overlay - Only visible on mobile when open */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <aside 
                className={`
                    fixed lg:static inset-y-0 left-0 z-50
                    w-64 bg-white border-r border-gray-200 
                    flex flex-col h-screen 
                    transform transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
            >
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <a href="/" className="cursor-pointer">
                        <img src={Logo} alt="EventCraft Logo" className="w-32 h-auto block" />
                    </a>
                    {/* Close button for Mobile */}
                    <button 
                        onClick={onClose} 
                        className="lg:hidden p-2 text-gray-500 hover:text-red-500 transition-colors"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {}
            <nav className="flex-1 py-6 overflow-y-auto overflow-y-auto min-h-0">
                    <ul className="space-y-1">
                        {menuItems.map((item) => {
                        const IconComponent = item.icon;
                        
                        return (
                                <li key={item.id}>
                                    {item.path ? (
                                        <Link
                                            to={item.path}
                                        onClick={() => onClose && onClose()} // Close on click (mobile)
                                            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${
                                            activeView === item.id
                                                ? 'border-black text-black bg-gray-50'
                                                : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
                                        }`}
                                        >
                                            <span className="text-lg">
                                            <IconComponent />
                                        </span>
                                            {item.label}
                                        </Link>
                                    ) : (
                                        <button
                                            onClick={() => {
                                            handleMenuClick(item);
                                            onClose && onClose();
                                        }}
                                            className={`w-full cursor-pointer flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${
                                            activeView === item.id
                                                    ? 'border-black text-black bg-gray-50'
                                                    : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="text-lg">
                                            <IconComponent />
                                        </span>
                                            {item.label}
                                        </button>
                                    )}
                                </li>
                            );
                    })}
                    </ul>
                </nav>

            {}
            <div className="border-t border-gray-100 flex-shrink-0">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 cursor-pointer text-gray-600 hover:text-black font-medium px-6 py-4 transition-colors group w-full text-left"
                >
                    <span>Log Out</span>
                    <FaArrowRight className="text-sm group-hover:translate-x-1 transition-transform ml-auto" />
                </button>
            </div>
        </aside>
    );
};
export default Sidebar;

