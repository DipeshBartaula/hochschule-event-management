import { useState } from 'react'
import './App.css'
import LandingPage from './pages/LandingPage';
import EventDetails from './pages/EventDetails';
import UserDashboard from './pages/UserDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { EventProvider } from './context/EventContext';
import EventsWithChat from './features/events/pages/EventWithChat'
import LoginPage from './pages/LoginPage';
import { ToastContainer } from 'react-toastify';
import RequireAuth from './components/RequireAuth';
import RequireRole from './components/RequireRole';
import DashboardAdmin from './pages/DashboardAdmin';
import AttendanceList from './components/dashboard/AttendanceList';
import PrivateChat from './pages/raw_pages/PrivateChat';
import InboxPage from './pages/raw_pages/InboxPage';
import JoinEventForm from './components/dashboard/JoinEventForm';
import AdminDashboard from './pages/AdminDashboard'; 
function App() {
  return (
    <EventProvider>
      {/* <Router> */}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/event/:id" element={<EventDetails />} />
        <Route path="/organizer-dashboard" element={
          <RequireAuth>
            <RequireRole allowed="EventOwner">
              <OrganizerDashboard />
            </RequireRole>
          </RequireAuth>
        } />
        <Route path="/organizer/attendance/:eventId" element={<AttendanceList />} />

        <Route path="/user-dashboard" element={
          <RequireAuth>
            <RequireRole allowed="Participant">
              <UserDashboard />
            </RequireRole>
          </RequireAuth>
        } />

        <Route path="/user-dashboard/chat" element={<EventsWithChat />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard/admin"
          element={
            <RequireAuth>
              <RequireRole allowed="Admin">
                <DashboardAdmin />
              </RequireRole>
            </RequireAuth>
          }
        />
        {/* <Route path="/chat/:chatGroupId" element={<PrivateChat />} />
        <Route path="/inbox" element={<InboxPage />} /> */}


      </Routes>
      {/* </Router> */}
      <ToastContainer position="top-right" />
    </EventProvider>

  );
}
export default App
