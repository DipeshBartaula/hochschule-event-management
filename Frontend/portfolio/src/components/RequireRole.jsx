import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const roleFallback = {
  Admin: "/dashboard/admin",
  EventOwner: "/dashboard/event-owner",
  Participant: "/dashboard/participant",
};

const RequireRole = ({ allowedRoles, children }) => {
  const location = useLocation();
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate to={roleFallback[user.role] ?? "/login"} replace />
    );
  }

  return children;
};

export default RequireRole;

