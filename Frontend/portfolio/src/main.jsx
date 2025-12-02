import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <div className="w-full bg-gray-900/95 text-center text-xs md:text-sm text-gray-300 py-2 shadow-md">
          Fulda University of Applied Sciences Software Engineering Project, Winter
          2025/26 — For Demonstration Only
        </div>

        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
