import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaCalendarAlt, FaPlusCircle, FaChartBar, FaComments, FaArrowRight } from 'react-icons/fa';
import Logo from "../../assets/logo-new.png";
import { useAuth } from '../../context/AuthProvider';


const Sidebar = ({ activeView, setActiveView, menuItems = [] }) => {
    // Default items if none provided (fallback or empty)
    const items = menuItems.length > 0 ? menuItems : [];
    const {logout} = useAuth();


    const handleLogout = () => {
        // close menus then logout
        try {
        logout();
        } catch (err) {
        // fallback: navigate to login anyway
        console.error("logout error", err);
        navigate("/login", { replace: true });
        }
    };
    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
            <div className="p-4 border-b border-gray-100">
                {/* <h1 className="text-2xl font-bold tracking-tight">EventCraft</h1> */}
                <a href="/" className="cursor-pointer"><img src={Logo} alt="EventCraft Logo" className="w-[70%] h-12 block" /></a>
            </div>

            <nav className="flex-1 py-6">
                <ul className="space-y-1">
                    {items.map((item) => (
                        <li key={item.id}>
                            {item.path ? (
                                <Link
                                    to={item.path}
                                    className="w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 border-transparent text-gray-500 hover:text-black hover:bg-gray-50"
                                >
                                    <span className="text-lg">{item.icon}</span>
                                    {item.label}
                                </Link>
                            ) : (
                                <button
                                    onClick={() => setActiveView(item.id)}
                                    className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-4 ${activeView === item.id
                                        ? 'border-black text-black bg-gray-50'
                                        : 'border-transparent text-gray-500 hover:text-black hover:bg-gray-50'
                                        }`}
                                >
                                    <span className="text-lg">{item.icon}</span>
                                    {item.label}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="mt-auto">
  <button
    onClick={handleLogout}
    className="flex items-center gap-3 text-gray-600 hover:text-black font-medium px-6 py-4 transition-colors group border-t border-gray-100 w-full text-left"
  >
    Log Out
    <FaArrowRight className="text-sm group-hover:translate-x-1 transition-transform ml-auto" />
  </button>
</div>
        </aside>
    );
};

export default Sidebar;
