import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import useAuth from "../hooks/useAuth.js";

const roleRedirect = {
  Admin: "/dashboard/admin",
  EventOwner: "/dashboard/event-owner",
  Participant: "/dashboard/participant",
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, user } = useAuth();
  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate(roleRedirect[user.role] ?? "/dashboard/participant", {
        replace: true,
      });
    }
  }, [user, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const authenticatedUser = await login(
        formValues.email.trim(),
        formValues.password,
      );

      toast.success(`Welcome back, ${authenticatedUser.full_name}!`);

      const fallbackRoute =
        roleRedirect[authenticatedUser.role] ?? "/dashboard/participant";
      const redirectPath =
        location.state?.from?.pathname && location.state.from.pathname !== "/login"
          ? location.state.from.pathname
          : fallbackRoute;

      navigate(redirectPath, { replace: true });
    } catch (err) {
      const message = err?.message ?? "Login failed. Please try again.";
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-indigo-400 font-semibold">
            EventCraft Access
          </p>
          <h1 className="text-3xl font-bold text-white mt-2">Sign in</h1>
          <p className="text-sm text-slate-400 mt-2">
            Use your role-based credentials to continue.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs font-medium uppercase text-slate-400 tracking-wide">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="admin@eventcraft.com"
              value={formValues.email}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/40 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
              required
            />
          </div>

          <div>
            <label className="text-xs font-medium uppercase text-slate-400 tracking-wide">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              value={formValues.password}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950/40 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
              required
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-rose-400 bg-rose-400/10 border border-rose-400/40 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Signing you in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-xs text-slate-500 space-y-1">
          <p className="font-semibold text-slate-400">Demo Accounts</p>
          <p>Admin · admin@eventcraft.com</p>
          <p>Event Owner · alice@eventcraft.com</p>
          <p>Participant · bob@eventcraft.com</p>
          <p>Password for all demo users: <span className="text-indigo-300 font-mono">Password123!</span></p>
        </div>
      </div>
    </div>
  );
};

export default Login;

