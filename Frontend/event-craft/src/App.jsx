import React from "react";
import "./App.css";
import LandingPage from "./pages/LandingPage";
import EventDetails from "./pages/EventDetails";
import UserDashboard from "./pages/UserDashboard";
import OrganizerDashboard from "./pages/OrganizerDashboard";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { EventProvider } from "./context/EventContext";
import EventsWithChat from "./features/events/pages/EventWithChat";
import LoginPage from "./pages/LoginPage";
import { ToastContainer } from "react-toastify";
import RequireAuth from "./components/RequireAuth";
import RequireRole from "./components/RequireRole";
import AttendanceList from "./components/dashboard/AttendanceList";
import SignupPage from "./pages/SignupPage";
import AdminPendingEvents from "./pages/AdminPendingEvents";
import AdminEventDetails from "./pages/AdminEventDetails";
import AdminApprovedEvents from "./pages/AdminApprovedEvents";
import AdminRejectedEvents from "./pages/AdminRejectedEvents";
import AdminChangesRequested from "./pages/AdminChangesRequested";
import AdminUsersList from "./pages/AdminUsersList";
import AdminUserProfile from "./pages/AdminUserProfile";
import DashboardAdmin from "./pages/DashboardAdmin";
import AdminConfiguration from "./pages/AdminConfiguration";
import AdminMessages from "./pages/AdminMessages";
import AdvancedSearch from "./pages/AdvancedSearch";
import UserProfile from "./pages/UserProfile";
import CoffeeBuddiesOnboarding from "./pages/CoffeeBuddiesOnboarding";
import { NotificationProvider } from "./context/NotificationContext";

import LoyaltyPage from "./pages/participant/LoyaltyPage";
import BonusShopPage from "./pages/participant/BonusShopPage";
import ManageShopPage from "./pages/eventOwner/ManageShopPage";
import SponsorshipsPage from "./pages/eventOwner/SponsorshipsPage";
import AdminSponsorshipsPage from "./pages/admin/AdminSponsorshipsPage";
import SponsoredNotification from "./components/notifications/SponsoredNotification";
function App() {
  return (
    <NotificationProvider>
      <EventProvider>
        {}
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/search" element={<AdvancedSearch />} />
          <Route path="/event/:id" element={<EventDetails />} />
          <Route
            path="/organizer-dashboard"
            element={
              <RequireAuth>
                <RequireRole allowed="EventOwner">
                  <OrganizerDashboard />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/organizer/attendance/:eventId"
            element={<AttendanceList />}
          />

          <Route
            path="/user-dashboard"
            element={
              <RequireAuth>
                <RequireRole allowed="Participant">
                  <UserDashboard />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<SignupPage />} />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <RequireRole allowed={["Participant", "EventOwner", "Admin"]}>
                  <UserProfile />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/coffee-buddies/onboarding"
            element={<CoffeeBuddiesOnboarding />}
          />

          <Route
            path="/user-dashboard/chat"
            element={
              <RequireAuth>
                <RequireRole allowed={["Participant", "EventOwner"]}>
                  <EventsWithChat />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/admin-dashboard/chat"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <EventsWithChat />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/admin-dashboard"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <DashboardAdmin />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/pending-events"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminPendingEvents />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/changes-requested"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminChangesRequested />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/users"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminUsersList />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/users/:userId/profile"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminUserProfile />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/approved-events"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminApprovedEvents />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/rejected-events"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminRejectedEvents />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/events/:id"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminEventDetails />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/configurations"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminConfiguration />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/messages"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminMessages />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/loyalty-points"
            element={
              <RequireAuth>
                <RequireRole allowed="Participant">
                  <LoyaltyPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/bonus-shop"
            element={
              <RequireAuth>
                <RequireRole allowed="Participant">
                  <BonusShopPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/manage-shop"
            element={
              <RequireAuth>
                <RequireRole allowed="EventOwner">
                  <ManageShopPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/sponsorships"
            element={
              <RequireAuth>
                <RequireRole allowed="EventOwner">
                  <SponsorshipsPage />
                </RequireRole>
              </RequireAuth>
            }
          />

          <Route
            path="/admin/sponsorships"
            element={
              <RequireAuth>
                <RequireRole allowed="Admin">
                  <AdminSponsorshipsPage />
                </RequireRole>
              </RequireAuth>
            }
          />
        </Routes>
        {/* </Router> */}
        <ToastContainer position="top-right" />
        <SponsoredNotification />
      </EventProvider>
    </NotificationProvider>
  );
}
export default App;
