import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  User, Mail, Lock, Building2, Phone,
  ArrowRight, Loader2, CheckCircle2, ShieldCheck, Eye, EyeOff
} from "lucide-react";
import Navbar from "../components/Navbar";
import { registerUser } from "../lib/api";


const API_URL = import.meta.env.VITE_BACKEND_API_URL;

const passwordMeetsCriteria = (pw) => {
  const re = /^(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
  return re.test(pw);
};

export default function SignupPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState("Participant");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
    phone_number: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
  }

  function validateAll() {
    const errs = {};

    if (!form.full_name.trim()) errs.full_name = "Full name is required.";

    if (!form.email.trim()) {
      errs.email = "Email is required.";
    } else if (!form.email.includes("@") || !form.email.toLowerCase().endsWith("@hs-fulda.de")) {
      errs.email = "Email must be a valid @hs-fulda.de address.";
    }

    if (!form.password) {
      errs.password = "Password is required.";
    } else if (!passwordMeetsCriteria(form.password)) {
      errs.password = "Password must be at least 8 chars, include uppercase, number & symbol.";
    }

    if (!form.confirmPassword) {
      errs.confirmPassword = "Please confirm your password.";
    } else if (form.confirmPassword !== form.password) {
      errs.confirmPassword = "Passwords do not match.";
    }
    if (form.phone_number && form.phone_number.length > 25) {
      errs.phone_number = "Contact number looks too long.";
    }

    if (role === "EventOwner") {
      if (!form.organizationName || !form.organizationName.trim()) {
        errs.organizationName = "Organization name is required.";
      }

    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateAll()) {
      toast.error("Please fix the highlighted errors.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        role,
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone_number: form.phone_number.trim() || undefined,
        ...(role === "EventOwner" && {
          organizationName: form.organizationName.trim()
          // contactNumber: form.contactNumber.trim() || undefined,
        }),
      };

      //   const res = await axios.post(API_URL, payload);
      const res = await registerUser(payload);
      console.log("user is", res)
      if (res.status === 201 || res.status === 200) {
        toast.success("Account created successfully.");
        navigate("/login", { replace: true });
      } else {
        toast.success(res.data?.message || "Registered — please login.");
        navigate("/login", { replace: true });
      }
    } catch (err) {
      console.error("Signup error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0] ||
        "Registration failed. Try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 flex">

        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-multiply"></div>

          <div className="relative z-10 px-12 text-white">
            <h1 className="text-5xl font-bold mb-6 drop-shadow-sm">Join the Community</h1>
            <p className="text-xl text-emerald-50 mb-8 max-w-md leading-relaxed drop-shadow-sm">
              Connect with peers, organize events, and discover what's happening at HS Fulda.
            </p>
            <div className="flex gap-4 items-center text-sm font-medium text-emerald-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-white" /> Free to join
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-white" /> Campus verified
              </div>
            </div>
          </div>
        </div>

        {/* Right: Form Container */}
        <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-white">
          <div className="mx-auto w-full max-w-md">

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Create an account</h2>
              <p className="mt-2 text-sm text-gray-600">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-emerald-600 hover:text-emerald-500 transition-colors">
                  Sign in here
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">I am joining as a...</label>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    onClick={() => setRole("Participant")}
                    className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${role === "Participant"
                        ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                  >
                    <User className={`w-6 h-6 ${role === "Participant" ? "text-emerald-600" : "text-gray-400"}`} />
                    <span className={`text-sm font-semibold ${role === "Participant" ? "text-emerald-900" : "text-gray-600"}`}>Participant</span>
                  </div>

                  <div
                    onClick={() => setRole("EventOwner")}
                    className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${role === "EventOwner"
                        ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                  >
                    <Building2 className={`w-6 h-6 ${role === "EventOwner" ? "text-emerald-600" : "text-gray-400"}`} />
                    <span className={`text-sm font-semibold ${role === "EventOwner" ? "text-emerald-900" : "text-gray-600"}`}>EventOwner</span>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="full_name"
                      type="text"
                      value={form.full_name}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all ${errors.full_name ? "border-red-500 ring-red-200" : "border-gray-300"
                        }`}
                      placeholder="John Doe"
                    />
                  </div>
                  {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all ${errors.email ? "border-red-500 ring-red-200" : "border-gray-300"
                        }`}
                      placeholder="student@hs-fulda.de"
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all ${errors.password ? "border-red-500 ring-red-200" : "border-gray-300"
                        }`}
                      placeholder="••••••••"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500 flex items-start gap-1">
                    <ShieldCheck className="w-3 h-3 mt-0.5" />
                    {errors.password ? (
                      <span className="text-red-600">{errors.password}</span>
                    ) : (
                      "Min 8 chars, 1 uppercase, 1 number, 1 special char."
                    )}
                  </p>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={handleChange}
                      // Changed pr-3 to pr-10 to prevent text from going under the eye icon
                      className={`block w-full pl-10 pr-10 py-2.5 border rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all ${errors.confirmPassword ? "border-red-500 ring-red-200" : "border-gray-300"
                        }`}
                      placeholder="••••••••"
                    />
                    {/* Eye Icon Button */}
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute cursor-pointer inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Number <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="phone_number"
                      type="text"
                      value={form.phone_number}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all ${errors.phone_number ? "border-red-500 ring-red-200" : "border-gray-300"
                        }`}
                      placeholder="+49 123 456789"
                    />
                  </div>
                  {errors.phone_number && <p className="mt-1 text-xs text-red-600">{errors.phone_number}</p>}
                </div>
                {/* Organizer Extra Fields */}
                {role === "EventOwner" && (
                  <div className="pt-4 border-t border-gray-100 space-y-5 animate-in slide-in-from-top-2 fade-in">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Organization Name</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Building2 className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          name="organizationName"
                          type="text"
                          value={form.organizationName}
                          onChange={handleChange}
                          className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all ${errors.organizationName ? "border-red-500 ring-red-200" : "border-gray-300"
                            }`}
                          placeholder="e.g. Computer Science Club"
                        />
                      </div>
                      {errors.organizationName && <p className="mt-1 text-xs text-red-600">{errors.organizationName}</p>}
                    </div>


                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  // Applied a matching emerald button style that complements the sidebar
                  className="w-full cursor-pointer flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </>
  );
}