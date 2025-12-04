import { useState } from 'react'
import './App.css'
import LandingPage from './pages/LandingPage';
import EventDetails from './pages/EventDetails';
import UserDashboard from './pages/UserDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { EventProvider } from './context/EventContext';
import EventsWithChat from './features/events/pages/EventWithChat'

function App() {
  return (
    <EventProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/event/:id" element={<EventDetails />} />
          <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/user-dashboard/chat" element={<EventsWithChat />} />
        </Routes>
      </Router>
    </EventProvider>
  );
}

export default App
