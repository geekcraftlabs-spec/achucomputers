"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
} from "lucide-react";
import { formatZAR } from "@/lib/catalog";
import {
  clearStoredProfile,
  getStoredOrders,
  type OrderRecord,
} from "@/lib/orders";

interface AccountUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  streetAddress: string;
  suburb: string;
  city: string;
  province: string;
  postalCode: string;
}

interface AccountOrderRow {
  order_number: string;
  shipping_name: string;
  status: string;
  total: string | number;
  items_json: unknown[];
  created_at: string;
}

export default function AccountPage() {
  const [authMode, setAuthMode] = useState<"signin" | "register" | "forgot">("signin");
  const [user, setUser] = useState<AccountUser | null>(null);
  const [dbOrders, setDbOrders] = useState<AccountOrderRow[]>([]);
  const [guestOrders, setGuestOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Auth form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Delivery profile fields
  const [streetAddress, setStreetAddress] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("Johannesburg");
  const [province, setProvince] = useState("Gauteng");
  const [postalCode, setPostalCode] = useState("");

  // Delete account confirmation
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // Feedback
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [warningMsg, setWarningMsg] = useState("");

  const notifyHeaderAuthChanged = () => {
    window.dispatchEvent(new Event("achu-auth-changed"));
  };

  const populateFieldsFromUser = (u: AccountUser) => {
    setFullName(u.fullName || "");
    setEmail(u.email || "");
    setPhone(u.phone || "");
    setStreetAddress(u.streetAddress || "");
    setSuburb(u.suburb || "");
    setCity(u.city || "Johannesburg");
    setProvince(u.province || "Gauteng");
    setPostalCode(u.postalCode || "");
  };

  const resetFormFields = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setStreetAddress("");
    setSuburb("");
    setCity("Johannesburg");
    setProvince("Gauteng");
    setPostalCode("");
  };

  useEffect(() => {
    let active = true;

    async function loadSessionAndOrders() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        const meData = await meRes.json();

        if (!active) return;

        if (meData.user) {
          setUser(meData.user);
          populateFieldsFromUser(meData.user);

          const ordRes = await fetch("/api/orders", { cache: "no-store" });
          const ordData = await ordRes.json();
          if (active && Array.isArray(ordData.orders)) {
            setDbOrders(ordData.orders);
          }
        }
      } catch {
        // Keep page usable if offline
      } finally {
        if (active) {
          setGuestOrders(getStoredOrders().filter((o) => o.isGuestOrder === true));
          setLoading(false);
        }
      }
    }

    loadSessionAndOrders();
    return () => {
      active = false;
    };
  }, []);

  const clearBanners = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setWarningMsg("");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearBanners();
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create account.");
        return;
      }

      setUser(data.user);
      populateFieldsFromUser(data.user);
      setPassword("");
      notifyHeaderAuthChanged();

      if (data.emailSent) {
        setSuccessMsg(
          `Account created! A confirmation email has been sent to ${data.user.email}.`
        );
      } else {
        setSuccessMsg("Account created and signed in!");
        setWarningMsg(
          `Welcome email could not be sent right now: ${data.emailWarning || "Please check email settings."}`
        );
      }
    } catch {
      setErrorMsg("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearBanners();
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Invalid email or password.");
        return;
      }

      setUser(data.user);
      populateFieldsFromUser(data.user);
      setPassword("");
      notifyHeaderAuthChanged();
      setSuccessMsg(`Signed in as ${data.user.email}.`);

      const ordRes = await fetch("/api/orders", { cache: "no-store" });
      const ordData = await ordRes.json();
      if (Array.isArray(ordData.orders)) {
        setDbOrders(ordData.orders);
      }
    } catch {
      setErrorMsg("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearBanners();
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send password reset email.");
        return;
      }

      setSuccessMsg(
        data.message || "If an account exists, a password reset link was sent."
      );
    } catch {
      setErrorMsg("Network error while requesting password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    clearBanners();
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          streetAddress,
          suburb,
          city,
          province,
          postalCode,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save delivery details.");
        return;
      }

      setUser(data.user);
      populateFieldsFromUser(data.user);
      notifyHeaderAuthChanged();
      setSuccessMsg("Delivery details saved to your account.");
    } catch {
      setErrorMsg("Network error while saving details.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    clearBanners();
    await fetch("/api/auth/logout", { method: "POST" });
    clearStoredProfile();
    setUser(null);
    setDbOrders([]);
    setConfirmDeleteOpen(false);
    resetFormFields();
    notifyHeaderAuthChanged();
    setSuccessMsg("You have been signed out.");
  };

  const handleDeleteAccount = async () => {
    clearBanners();
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/me", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.error || "Unable to delete account.");
        return;
      }

      clearStoredProfile();
      setUser(null);
      setDbOrders([]);
      setConfirmDeleteOpen(false);
      resetFormFields();
      notifyHeaderAuthChanged();
      setSuccessMsg("Your account has been permanently deleted.");
    } catch {
      setErrorMsg("Network error while deleting account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">
        Checking account session...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="text-xs text-slate-400 flex items-center gap-2 mb-2">
            <Link href="/" className="hover:text-amber-400">
              Home
            </Link>
            <span>/</span>
            <span className="text-amber-400 font-semibold">My Account</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {user ? `Welcome, ${user.fullName}` : "Customer Account & Orders"}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {user
              ? `Signed in as ${user.email} · Verified Customer Account`
              : "Create an account, sign in, or reset your password—guest checkout is always available."}
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-white cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4 text-amber-400" />
            <span>Sign Out</span>
          </button>
        )}
      </div>

      {/* Feedback Banners */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-red-800 font-medium">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-emerald-800 font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {warningMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-amber-900 font-medium">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <span>{warningMsg}</span>
        </div>
      )}

      {!user ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Auth Card */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => {
                  clearBanners();
                  setAuthMode("signin");
                }}
                className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  authMode === "signin"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearBanners();
                  setAuthMode("register");
                }}
                className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  authMode === "register"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Create Account</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearBanners();
                  setAuthMode("forgot");
                }}
                className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  authMode === "forgot"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>Reset</span>
              </button>
            </div>

            {authMode === "signin" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        clearBanners();
                        setAuthMode("forgot");
                      }}
                      className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
                >
                  {submitting ? "Signing In..." : "Sign In"}
                </button>
              </form>
            )}

            {authMode === "register" && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name or Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Takunda Makasi"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+27 82 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Create Password (min. 6 characters) *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
                >
                  {submitting ? "Creating Account..." : "Create Account"}
                </button>
              </form>
            )}

            {authMode === "forgot" && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  Enter the email address you registered with. We will email you a
                  secure password-reset link valid for 1 hour.
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registered Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-amber-400" />
                  <span>{submitting ? "Sending Reset Email..." : "Send Password Reset Link"}</span>
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Your account and order history are securely saved and accessible from any device.
              </span>
            </div>
          </div>

          {/* Right: Benefits + True Guest Orders Only */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
              <h2 className="text-lg font-extrabold text-slate-900">
                Why Create an Account?
              </h2>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Receive instant email confirmation and easy password recovery</li>
                <li>• Auto-fill your Johannesburg / SA Courier Guy delivery address</li>
                <li>• View order receipts and 6-month warranty history across devices</li>
                <li>• Guest checkout remains available anytime without signing in</li>
              </ul>
            </div>

            {guestOrders.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-amber-600" />
                  <span>Guest Orders on This Device ({guestOrders.length})</span>
                </h2>
                <div className="space-y-2.5">
                  {guestOrders.map((ord) => (
                    <Link
                      key={ord.orderNumber}
                      href={`/order/confirmation?id=${encodeURIComponent(ord.orderNumber)}`}
                      className="block p-3.5 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sm text-slate-900">
                          {ord.orderNumber}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatZAR(ord.total)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {ord.items.length} item(s) · {ord.shipping.name}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Saved Delivery Profile + Delete Account */}
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleUpdateProfile}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
            >
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-600" />
                <span>Saved Delivery &amp; Contact Details</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="e.g. 68 Villa Street, Unit 1"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Suburb
                  </label>
                  <input
                    type="text"
                    value={suburb}
                    onChange={(e) => setSuburb(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Province
                  </label>
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-bold text-sm cursor-pointer"
              >
                {submitting ? "Saving..." : "Save Delivery Details"}
              </button>
            </form>

            {/* Account Deletion (POPIA) */}
            <div className="bg-white rounded-2xl border border-red-200 p-6 space-y-3 shadow-xs">
              <h3 className="text-sm font-extrabold text-red-700">
                Account Management
              </h3>
              <p className="text-xs text-slate-600">
                Want to remove your profile from Achu &amp; Sons? This permanently deletes
                your login credentials and saved delivery details.
              </p>

              {!confirmDeleteOpen ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete My Account</span>
                </button>
              ) : (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-3">
                  <p className="text-xs font-semibold text-red-800">
                    Are you sure you want to permanently delete {user.email}?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleDeleteAccount}
                      className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {submitting ? "Deleting..." : "Yes, Delete Permanently"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOpen(false)}
                      className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order History */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-600" />
              <span>Account Order History ({dbOrders.length})</span>
            </h2>

            {dbOrders.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  No orders linked to your account yet.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Browse Hardware
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {dbOrders.map((ord) => (
                  <Link
                    key={ord.order_number}
                    href={`/order/confirmation?id=${encodeURIComponent(ord.order_number)}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-slate-900">
                        {ord.order_number}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatZAR(Number(ord.total))}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {Array.isArray(ord.items_json) ? ord.items_json.length : 0} item(s) ·{" "}
                      {ord.shipping_name}
                    </div>
                    <div className="text-xs text-emerald-700 font-semibold mt-1">
                      {ord.status}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}