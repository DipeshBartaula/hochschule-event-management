import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

export default function RequireRole({ allowed = [], children }) {
  const { user: ctxUser, loading } = useAuth();
  const location = useLocation();

  const navUser = location.state?.user ?? null;

  let storedUser = null;
  try {
    const s = localStorage.getItem("user");
    storedUser = s ? JSON.parse(s) : null;
  } catch (e) {
    storedUser = null;
  }

  if (loading) return <div className="p-8">Checking authentication...</div>;

  const user = navUser || storedUser || ctxUser;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const allowedArr = Array.isArray(allowed) ? allowed : [allowed];

  if (!allowedArr.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


































