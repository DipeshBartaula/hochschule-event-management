import React, { useState,useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../context/AuthProvider";
import roleToPath from "../lib/roleRedirect";
import Navbar from "../components/Navbar";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user,login } = useAuth();
  const [emailError, setEmailError] = useState("");

  const [form, setForm] = useState({ email: "", password: "" });
  const [loadingLocal, setLoadingLocal] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const handleChange = (e) => {
    // setForm({ ...form, [e.target.name]: e.target.value });
    const { name, value } = e.target;
        setForm({ ...form, [name]: value });

    if (name === "email") {
        const err = validateEmail(value);
        setEmailError(err);
    }
  };

  useEffect(() => {
  if (user) {
    const target = roleToPath(user.role);
    navigate(target, { replace: true });
  }
}, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailValidation = validateEmail(form.email);
    if (!form.email || !form.password) {
        toast.error("Please enter both email and password.");
        return;
    }
    if (emailValidation) {
        setEmailError(emailValidation);
        toast.error(emailValidation);
        return;
    }
    setLoadingLocal(true);
    try {
    //   await login({ email: form.email, password: form.password });
    //   toast.success("Logged in");
    //   navigate(from, { replace: true });

    const result = await login({ email: form.email, password: form.password });
        console.log("Login result:", result);

    // login() returns { success: true, user }
    // const loggedUser = result?.user;
    //     console.log("hee",loggedUser)
    // toast.success("Logged in");

    // // If the user was redirected to login from a protected page, go back there
    // const fromPath = location.state?.from?.pathname;
    // if (fromPath && fromPath !== "/login") {
    //     console.log("donnajf",target)
    //   navigate(fromPath, { replace: true });
    //   return;
    // }

    // // Otherwise navigate by role
    // const target = roleToPath(loggedUser?.role);
    // console.log("target is",target)
    // navigate(target, { replace: true });

    const loggedUser = result?.user;
    if (!loggedUser) {
      const stored = localStorage.getItem("user");
      console.warn("No user returned in login response, using localStorage:", stored);
      const parsed = stored ? JSON.parse(stored) : null;
      const targetFallback = roleToPath(parsed?.role);
      navigate(targetFallback || "/dashboard/participant", { replace: true });
      return;
    }

    // If the user was redirected to login from a protected route, go back there
    // const fromPath = location.state?.from?.pathname;
    // if (fromPath && fromPath !== "/login") {
    //     console.log("pspppspspp")
    //     navigate(fromPath, { replace: true, state: { user: loggedUser } });
    //     return;
    // }

    // Otherwise navigate by role (using normalized mapper)
    const target = roleToPath(loggedUser.role);
    console.log("Redirecting user with role", loggedUser.role, "->", target);
    navigate(target, { replace: true, state: { user: loggedUser } });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || "Login failed";
      toast.error(msg);
    } finally {
      setLoadingLocal(false);
    }
  };


  const validateEmail = (value) => {
        const trimmed = (value || "").trim();
        if (!trimmed) return "Email is required.";

        const domainRegex = /^[^\s@]+@informatik\.hs-fulda\.de$/i;
        if (!domainRegex.test(trimmed))
            return "Email must end with @informatik.hs-fulda.de";

        return "";
    };

    
  return (<>
        <Navbar/>
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-semibold mb-4">Sign in</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm">Email</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
                className={`mt-1 block w-full rounded-md border px-3 py-2 ${
                emailError ? "border-red-500" : ""
                }`}              
                placeholder="you@informatik.hs-fulda.de"
            />
              {emailError && (
                    <p className="text-red-600 text-sm mt-1">{emailError}</p>
                )}
          </label>

          <label className="block">
            <span className="text-sm">Password</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border px-3 py-2"
              placeholder="Your password"
            />
          </label>

        <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="form-checkbox" />
              <span className="text-gray-600">Remember me</span>
            </label>
            <Link to="/forgot" className="text-indigo-600 hover:underline">Forgot?</Link>
          </div>

          <button
            type="submit"
            disabled={loadingLocal}
            className={`w-full mt-2 rounded-xl px-4 py-2 text-white ${loadingLocal ? "bg-emerald-300" : "bg-emerald-400 hover:bg-emerald-500"}`}
          >
            {loadingLocal ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          Don’t have an account? <Link to="/register" className="text-indigo-600 hover:underline">Create one</Link>
        </div>
      </div>
    </div>
    </>
  );
}
