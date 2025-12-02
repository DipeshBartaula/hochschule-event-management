import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const EventOwnerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <section className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-emerald-400 mb-4">
          Event Owner Portal
        </p>
        <h1 className="text-4xl font-bold mb-4">
          This is the event owner page.
        </h1>
        <p className="text-slate-400 mb-8">
          Hello {user?.full_name ?? "organizer"}. Only event owners with a valid
          JWT token can reach this page.
        </p>
        <button
          onClick={handleLogout}
          className="rounded-full border border-white/20 px-6 py-2 text-sm font-semibold hover:bg-white/10 transition"
        >
          Log out
        </button>
      </div>
    </section>
  );
};

export default EventOwnerDashboard;

