import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createAccountState, createFreshAccountState, usePortfolio } from "../context/PortfolioContext";

// User Icon
const UserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className="w-5 h-5 sm:w-6 sm:h-6"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
  </svg>
);

// Email Icon
const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className="w-5 h-5 sm:w-6 sm:h-6"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

// Lock Icon
const LockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className="w-5 h-5 sm:w-6 sm:h-6"
  >
    <rect x="3" y="10" width="18" height="12" rx="2" />
    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
    <path d="M12 14v4" />
  </svg>
);

// Eye Icon
const EyeIcon = ({ visible }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    className="w-5 h-5"
  >
    {visible ? (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M3 3l18 18" />
        <path d="M10.6 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 3.8" />
        <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.5 0 2.8-.4 4-1" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </>
    )}
  </svg>
);

// Reads the error message returned by the API
const getErrorMessage = (body, status) => {
  try {
    const data = JSON.parse(body);
    const list = data.errors || (Array.isArray(data) ? data : null);
    if (list) {
      return Object.values(list)
        .flat()
        .map((e) => e.description || e)
        .join(" ");
    }
    return (
      data.message || data.detail || data.title || `Request failed (${status})`
    );
  } catch {
    return body && body.length < 200 ? body : `Request failed (${status})`;
  }
};

const Signup = () => {
  const navigate = useNavigate();
  const { update } = usePortfolio();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/Authentication/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          password: formData.password,
          headline: "",
          contactEmail: formData.email.trim(),
          avatarUrl: "",
          defaultTone: "Professional",
          portfolioLang: "en",
        }),
      });

      if (!res.ok) {
        setError(getErrorMessage(await res.text(), res.status));
        return;
      }

      const responseText = await res.text();
      let responseData = {};
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch {
        responseData = {};
      }
      update(createFreshAccountState(createAccountState(responseData, {
        name: formData.fullName.trim(),
        email: formData.email.trim(),
      })));
      alert("Account created successfully!");
      navigate("/login");
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full h-[52px] sm:h-[56px] rounded-2xl border border-[#dcd9f2] bg-white pl-14 sm:pl-16 pr-12 text-sm sm:text-base text-[#171c3d] placeholder:text-[#9290bb] outline-none transition-all duration-300 focus:border-[#6235df] focus:ring-4 focus:ring-purple-100";

  const iconStyle =
    "absolute left-5 top-1/2 -translate-y-1/2 text-[#55548d]";

  return (
    <div className="signup-page relative min-h-screen overflow-hidden bg-[#f8f6ff] flex items-center justify-center px-4 py-10">
      {/* Background Decorations */}
      <div className="absolute -top-28 -left-28 w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-[#e4d9ff] opacity-80" />

      <div className="absolute top-[35%] -right-32 w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-[#e6dcff] opacity-80" />

      <div className="absolute -bottom-40 left-[15%] w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#e9deff] opacity-70" />

      {/* Decorative Lines */}
      <div className="absolute top-[7%] right-[9%] flex gap-2 rotate-12">
        <span className="w-2 h-6 sm:h-8 rounded-full bg-[#6738e8] rotate-12" />
        <span className="w-2 h-6 sm:h-8 rounded-full bg-[#6738e8] rotate-45" />
        <span className="w-2 h-6 sm:h-8 rounded-full bg-[#6738e8] rotate-90" />
      </div>

      {/* Signup Card */}
      <div className="relative z-10 w-full max-w-[620px] rounded-[28px] sm:rounded-[35px] bg-white/95 px-5 py-7 sm:px-10 sm:py-9 shadow-[0_20px_60px_rgba(103,56,232,0.15)]">

        {/* Logo */}
        <div className="flex justify-center mb-4">
          <div className="relative flex items-center justify-center">
            <span className="text-[76px] sm:text-[90px] leading-none font-black text-[#6031df] tracking-tighter">
              P
            </span>

            <span className="absolute -left-5 top-5 text-2xl text-[#6738e8]">
              ✦
            </span>

            <span className="absolute -right-5 top-0 text-xl text-[#6738e8]">
              ✦
            </span>

            <span className="absolute -right-4 top-9 text-sm text-[#6738e8]">
              ✦
            </span>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-7">
          <h1 className="text-[26px] sm:text-3xl md:text-4xl font-bold tracking-tight text-[#101936] mb-2">
            Create Your Account
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-[#55548d]">
            Let's get started! It's quick and easy.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name */}
          <div className="relative">
            <span className={iconStyle}>
              <UserIcon />
            </span>

            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full Name"
              required
              autoComplete="name"
              className={inputStyle}
            />
          </div>

          {/* Email */}
          <div className="relative">
            <span className={iconStyle}>
              <MailIcon />
            </span>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              required
              autoComplete="email"
              className={inputStyle}
            />
          </div>

          {/* Password */}
          <div className="relative">
            <span className={iconStyle}>
              <LockIcon />
            </span>

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              autoComplete="new-password"
              className={inputStyle}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-[#55548d] hover:text-[#6235df]"
              aria-label="Toggle password visibility"
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <span className={iconStyle}>
              <LockIcon />
            </span>

            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              required
              autoComplete="new-password"
              className={inputStyle}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-5 top-1/2 -translate-y-1/2 text-[#55548d] hover:text-[#6235df]"
              aria-label="Toggle confirm password visibility"
            >
              <EyeIcon visible={showConfirmPassword} />
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-red-500 text-xs sm:text-sm text-center">
              {error}
            </p>
          )}

          {/* Signup Button */}
          <button
            type="submit"
            disabled={loading}
            className="group w-full h-[58px] sm:h-[64px] mt-2 rounded-2xl bg-gradient-to-r from-[#6335df] to-[#5727d5] text-white text-lg sm:text-xl font-semibold shadow-lg shadow-purple-300/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-4 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Sign Up"}

            <span className="text-2xl group-hover:translate-x-1 transition-transform">
              →
            </span>
          </button>

        </form>

        {/* Sign In Link */}
        <div className="text-center mt-6 text-sm sm:text-base text-[#55548d]">
          Already have an account?

          <Link
            to="/login"
            className="ml-2 font-semibold text-[#6031df] hover:text-[#4520b5] transition-colors"
          >
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Signup;
