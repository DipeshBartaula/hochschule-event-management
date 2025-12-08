import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.jsx'
import { AttendanceProvider } from './context/AttendanceContext.jsx'

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="flex flex-col h-screen overflow-hidden">
      <div className="w-full bg-gray-900/95 text-center text-xs md:text-sm text-gray-300 py-2 shadow-md shrink-0">
        Fulda University of Applied Sciences Software Engineering Project, Fall 2025/26 — For Demonstration Only
      </div>

      <BrowserRouter>
        <AuthProvider>
          <AttendanceProvider>
            <App />
          </AttendanceProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  </StrictMode>
);
