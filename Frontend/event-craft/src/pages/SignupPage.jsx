import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  User, Mail, Lock, Building2, Phone,
  ArrowRight, Loader2, CheckCircle2, ShieldCheck, Eye, EyeOff
} from "lucide-react";
import Navbar from "../components/Navbar";
import { registerUser } from "../lib/api";
import Input from "../components/ui/Input";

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
    if (!form.phone_number || !form.phone_number.trim()) {
      errs.phone_number = "Contact number is required.";
    } else if (form.phone_number.length > 25) {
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
                  <Input
                    label="Full Name"
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    icon={User}
                    error={errors.full_name}
                  />
                </div>

                {/* Email */}
                <div>
                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="student@hs-fulda.de"
                    icon={Mail}
                    error={errors.email}
                  />
                </div>

                {/* Password */}
                <div>
                  <Input
                    label="Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    icon={Lock}
                    error={errors.password}
                  />
                  {!errors.password && (
                    <p className="mt-1 text-xs text-gray-500 flex items-start gap-1">
                      <ShieldCheck className="w-3 h-3 mt-0.5" />
                      Min 8 chars, 1 uppercase, 1 number, 1 special char.
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <Input
                    label="Confirm Password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    icon={Lock}
                    error={errors.confirmPassword}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="text-gray-400 hover:text-gray-600 focus:outline-none flex items-center"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    }
                  />
                </div>
                <div>
                  <Input
                    label="Contact Number"
                    name="phone_number"
                    type="text"
                    value={form.phone_number}
                    onChange={handleChange}
                    placeholder="+49 123 456789"
                    icon={Phone}
                    error={errors.phone_number}
                    required
                  />
                </div>
                {/* Organizer Extra Fields */}
                {role === "EventOwner" && (
                  <div className="pt-4 border-t border-gray-100 space-y-5 animate-in slide-in-from-top-2 fade-in">
                    <div>
                      <Input
                        label="Organization Name"
                        name="organizationName"
                        type="text"
                        value={form.organizationName}
                        onChange={handleChange}
                        placeholder="e.g. Computer Science Club"
                        icon={Building2}
                        error={errors.organizationName}
                      />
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