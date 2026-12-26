/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { formatZAR } from "@/lib/catalog";
import {
  clearStoredProfile,
  getStoredOrders,
  getStoredProfile,
  saveStoredProfile,
  type CustomerProfile,
  type OrderRecord,
} from "@/lib/orders";

export default function AccountPage() {
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("Johannesburg");
  const [province, setProvince] = useState("Gauteng");
  const [postalCode, setPostalCode] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const saved = getStoredProfile();
    const history = getStoredOrders();
    setProfile(saved);
    setOrders(history);
    if (saved) {
      setFullName(saved.fullName);
      setEmail(saved.email);
      setPhone(saved.phone);
      setStreetAddress(saved.streetAddress);
      setSuburb(saved.suburb);
      setCity(saved.city);
      setProvince(saved.province);
      setPostalCode(saved.postalCode);
    }
    setHydrated(true);
  }, []);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    const nextProfile: CustomerProfile = {
      fullName:
        authMode === "register"
          ? fullName.trim() || "Valued Customer"
          : fullName.trim() || email.split("@")[0],
      email: email.trim(),
      phone: phone.trim() || "+27 ",
      streetAddress: streetAddress.trim(),
      suburb: suburb.trim(),
      city: city.trim() || "Johannesburg",
      province: province.trim() || "Gauteng",
      postalCode: postalCode.trim(),
    };

    saveStoredProfile(nextProfile);
    setProfile(nextProfile);
    setStatusMessage(
      authMode === "register"
        ? "Account created! Your delivery details will auto-fill at Checkout."
        : "Signed in! Welcome back to Achu & Sons Computer Complex."
    );
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CustomerProfile = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      streetAddress: streetAddress.trim(),
      suburb: suburb.trim(),
      city: city.trim(),
      province: province.trim(),
      postalCode: postalCode.trim(),
    };
    saveStoredProfile(updated);
    setProfile(updated);
    setStatusMessage("Saved delivery details updated.");
  };

  const handleSignOut = () => {
    clearStoredProfile();
    setProfile(null);
    setStatusMessage("");
  };

  if (!hydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">
        Loading account...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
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
            {profile ? `Welcome, ${profile.fullName}` : "Customer Account & Orders"}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Guest checkout is always available—signing in saves delivery info and tracks orders.
          </p>
        </div>

        {profile && (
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

      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-2.5 text-sm text-emerald-800 font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {!profile ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sign In / Create Account Card */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setAuthMode("signin")}
                className={`py-2.5 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  authMode === "signin"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`py-2.5 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  authMode === "register"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "register" && (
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
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+27 82 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password (Demo Session) *
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                {authMode === "register" ? "Create Buyer Account" : "Sign In"}
              </button>
            </form>

            <div className="pt-3 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Local browser demo session — passwords are never stored in plain text.
              </span>
            </div>
          </div>

          {/* Right: Guest Orders in Browser */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-600" />
              <span>Recent Test Orders on This Device ({orders.length})</span>
            </h2>

            {orders.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  No orders placed yet in this browser session.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  Browse Hardware
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <Link
                    key={ord.orderNumber}
                    href={`/order/confirmation?id=${encodeURIComponent(ord.orderNumber)}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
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
                      {ord.items.length} item(s) · {ord.shipping.name} · {ord.status}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Saved Delivery Profile */}
          <form
            onSubmit={handleSaveDetails}
            className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
          >
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-600" />
              <span>Saved Delivery &amp; Contact Info</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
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
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone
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
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm cursor-pointer"
            >
              Save Details
            </button>
          </form>

          {/* Order History */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-600" />
              <span>Order History ({orders.length})</span>
            </h2>

            {orders.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  You haven&apos;t completed a test order yet.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <Link
                    key={ord.orderNumber}
                    href={`/order/confirmation?id=${encodeURIComponent(ord.orderNumber)}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-slate-900">
                        {ord.orderNumber}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatZAR(ord.total)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {ord.items.length} item(s) · {ord.shipping.name}
                    </div>
                    <div className="text-xs text-emerald-700 font-semibold mt-1">
                      {ord.status} · View Printable Receipt →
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