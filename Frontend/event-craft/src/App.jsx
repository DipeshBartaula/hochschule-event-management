import { useState } from 'react'
import './App.css'
import LandingPage from './pages/LandingPage';
import EventDetails from './pages/EventDetails';
import UserDashboard from './pages/UserDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { EventProvider } from './context/EventContext';
import EventsWithChat from './features/events/pages/EventWithChat'
import JoinEventForm from './components/dashboard/JoinEventForm';
import AdminDashboard from './pages/AdminDashboard'; 
function App() {
  return (
    <EventProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/event/:id" element={<EventDetails />} />
          <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/user-dashboard/chat" element={<EventsWithChat />} />
          <Route path="/join-event" element={<JoinEventForm />} />
        </Routes>
      </Router>
    </EventProvider>
  );
}
export default App
