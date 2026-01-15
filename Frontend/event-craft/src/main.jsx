import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.jsx'
import { AttendanceProvider } from './context/AttendanceContext.jsx'
import { ReviewProvider } from './context/ReviewContext.jsx'   // ✅ ADD THIS

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="fixed inset-x-0 top-0 sm:z-100 bg-gray-900/95 text-center
                text-[10px] sm:text-xs md:text-sm text-gray-300
                py-1.5 sm:py-2 shadow-md">
      Fulda University of Applied Sciences Software Engineering Project, Fall 2025/26 — For Demonstration Only
    </div>
    <div className="pt-8 h-screen">
      <BrowserRouter>
        <AuthProvider>
          <AttendanceProvider>
            <ReviewProvider>     {/* ✅ ADD THIS */}

            <App />
            </ReviewProvider>

          </AttendanceProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  </StrictMode>
);
