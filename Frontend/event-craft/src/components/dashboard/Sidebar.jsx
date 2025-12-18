import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaTimes } from "react-icons/fa";
import Logo from "../../assets/logo-new.png";
import { useAuth } from "../../context/AuthProvider";

const Sidebar = ({
  activeView,
  setActiveView,
  menuItems = [],
  isOpen,
  onClose,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const statusItems = menuItems.length > 0 ? menuItems : [];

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
    if (!item.path && setActiveView) {
      setActiveView(item.id);
    }
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[55] lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-[60]
          w-64 bg-white shadow-xl border-r border-gray-100
          w-64 bg-white shadow-lg shadow-slate-200
          flex flex-col h-[98vh]
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo + close */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/50 to-blue-50/50">
          <Link to="/" onClick={onClose} className="cursor-pointer transition-transform hover:scale-105 duration-200">
            <img
              src={Logo}
              alt="EventCraft Logo"
              className="w-28 h-auto block drop-shadow-sm"
            />
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-2 cursor-pointer text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto py-2">
          <ul className="space-y-1 px-2">
            {statusItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeView === item.id;

              const activeClasses = "bg-emerald-50 text-emerald-700 shadow-lg shadow-gray-200";
              const inactiveClasses = "text-slate-500 hover:bg-slate-50 hover:text-emerald-600";

              const content = (
                <>
                  <span className={`text-lg transition-colors p-1.5 rounded-md ${isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-transparent'}`}>
                    {IconComponent && <IconComponent />}
                  </span>
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </>
              );

              if (item.path) {
                return (
                  <li key={item.id}>
                    <Link
                      to={item.path}
                      onClick={onClose}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-all duration-200 group ${isActive ? activeClasses : inactiveClasses
                        }`}
                    >
                      {content}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleMenuClick(item)}
                    className={`w-full cursor-pointer flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-all duration-200 group ${isActive ? activeClasses : inactiveClasses
                      }`}
                  >
                    {content}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100 bg-gray-50/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 cursor-pointer text-slate-600 hover:text-red-600 hover:bg-red-50 font-medium px-4 py-2.5 rounded-xl transition-all duration-200 group w-full text-left"
          >
            <span className="text-lg text-slate-400 group-hover:text-red-500 transition-colors">
              <FaArrowRight className="rotate-180" />
            </span>
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
