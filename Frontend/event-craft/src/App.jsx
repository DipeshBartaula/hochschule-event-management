import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Banner from './components/Banner'
import { Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RequireAuth from './components/RequireAuth'
import Dashboard from './pages/Dashboard'
import { ToastContainer } from "react-toastify";
import DashboardAdmin from './pages/DashboardAdmin'
import RequireRole from './components/RequireRole'
import DashboardEventOwner from './pages/DashboardEventOwner'
import DashboardParticipant from './pages/DashboardParticipant'

function App() {

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/"/>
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
        <Route
          path="/dashboard/event-owner"
          element={
            <RequireAuth>
              <RequireRole allowed="EventOwner">
                <DashboardEventOwner />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/dashboard/participant"
          element={
            <RequireAuth>
              <RequireRole allowed="Participant">
                <DashboardParticipant />
              </RequireRole>
            </RequireAuth>
          }
        />
      </Routes>
      <Banner />

      <ToastContainer position="top-right" />
    </>
  )
}

export default App
