import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import { useAuth } from "../context/AuthProvider";
import { toast } from "react-toastify";
import {
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaCog,
  FaTachometerAlt
} from "react-icons/fa";
import { fetchUserProfile, toggleUserStatus } from "../lib/api";
import Spinner from "../components/dashboard/Spinner";
import ProfileView from "../components/profile/ProfileView";

export default function AdminUserProfile() {
  const { user } = useAuth();
  const { userId } = useParams();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    console.log("AdminUserProfile loaded with userId:", userId);
    loadUserProfile();
  }, [userId]);

  const loadUserProfile = async () => {
    try {
      console.log("Loading user profile for userId:", userId);
      setLoading(true);
      const profile = await fetchUserProfile(userId);
      console.log("User profile loaded:", profile);
      setUserProfile(profile);
    } catch (error) {
      console.error("Error loading user profile:", error);
      toast.error("Failed to load user profile");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async () => {
    if (!userProfile) return;

    try {
      const newStatus = !userProfile.verified_status;
      await toggleUserStatus(userProfile.user_id, newStatus);

      setUserProfile({
        ...userProfile,
        verified_status: newStatus
      });

      toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error("Error toggling user status:", error);
      toast.error("Failed to update user status");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
        <Sidebar activeView={"users"} setActiveView={() => { }} menuItems={[
          { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
          { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
          { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
          { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
          { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
          { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
          { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
        ]}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)} />
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center py-12 text-gray-500">
              <Spinner size="lg" state="user profile" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
        <Sidebar activeView={"users"} setActiveView={() => { }} menuItems={[
          { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
          { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
          { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
          { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
          { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
          { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
          { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
        ]}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)} />
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-gray-500">User not found</div>
          </div>
        </main>
      </div>
    );
  }

  const renderHeaderActions = () => {
    if (userProfile.role === 'Admin') return null;

    return (
      <button
        onClick={handleToggleUserStatus}
        className={`inline-flex items-center cursor-pointer justify-center rounded-full px-6 py-3 text-sm font-medium transition-colors ${userProfile.verified_status
          ? 'bg-red-100 text-red-700 hover:bg-red-200'
          : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
          }`}
      >
        {userProfile.verified_status ? (
          <>
            <FaUserTimes className="mr-2" />
            Deactivate User
          </>
        ) : (
          <>
            <FaUserCheck className="mr-2" />
            Activate User
          </>
        )}
      </button>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar activeView={"users"} setActiveView={() => { }} menuItems={[
        { id: "dashboard", label: "Dashboard", icon: FaTachometerAlt, path: "/admin-dashboard" },
        { id: "pending-events", label: "Pending Events", icon: FaClock, path: "/admin/pending-events" },
        { id: "changes-requested", label: "Changes Requested", icon: FaExclamationTriangle, path: "/admin/changes-requested" },
        { id: "approved", label: "Approved", icon: FaCheckCircle, path: "/admin/approved-events" },
        { id: "rejected", label: "Rejected", icon: FaTimesCircle, path: "/admin/rejected-events" },
        { id: "users", label: "Users List", icon: FaUsers, path: "/admin/users" },
        { id: "configurations", label: "Configurations", icon: FaCog, path: "/admin/configurations" },
      ]}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <DashboardHeader user={user} searchTerm={searchTerm} onSearchChange={setSearchTerm} onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
        <ProfileView
          userProfile={userProfile}
          title={userProfile.full_name}
          onBack={() => navigate("/admin/users")}
          backLabel="Back to Users List"
          headerActions={renderHeaderActions()}
        />
      </main>
    </div>
  );
}