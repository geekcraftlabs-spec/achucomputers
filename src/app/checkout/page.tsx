/* eslint-disable @next/next/no-img-element */
"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatZAR } from "@/lib/catalog";
import {
  SHIPPING_OPTIONS,
  generateOrderNumber,
  getShippingOption,
  getStoredProfile,
  saveStoredOrder,
  saveStoredProfile,
  type CustomerProfile,
  type OrderRecord,
  type ShippingMethodId,
} from "@/lib/orders";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, subtotal, clearCart, isHydrated } = useCart();

  const initialShippingParam = searchParams.get("shipping") as ShippingMethodId | null;
  const initialCouponParam = searchParams.get("coupon");

  const [shippingId, setShippingId] = useState<ShippingMethodId>(
    SHIPPING_OPTIONS.some((o) => o.id === initialShippingParam)
      ? (initialShippingParam as ShippingMethodId)
      : "tcg-lpf"
  );

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("Johannesburg");
  const [province, setProvince] = useState("Gauteng");
  const [postalCode, setPostalCode] = useState("");

  const [savedProfile, setSavedProfile] = useState<CustomerProfile | null>(null);
  const [saveGuestDetails, setSaveGuestDetails] = useState(false);
  const [addNoteChecked, setAddNoteChecked] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [formError, setFormError] = useState("");

  const [yocoOpen, setYocoOpen] = useState(false);
  const [yocoMethod, setYocoMethod] = useState<
    "Yoco Card" | "Yoco Apple Pay" | "Yoco Google Pay"
  >("Yoco Card");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (active && data.user) {
          setIsAuthenticated(true);
          const u: CustomerProfile = {
            fullName: data.user.fullName || "",
            email: data.user.email || "",
            phone: data.user.phone || "",
            streetAddress: data.user.streetAddress || "",
            suburb: data.user.suburb || "",
            city: data.user.city || "Johannesburg",
            province: data.user.province || "Gauteng",
            postalCode: data.user.postalCode || "",
          };
          setSavedProfile(u);
          setFullName(u.fullName);
          setEmail(u.email);
          setPhone(u.phone);
          setStreetAddress(u.streetAddress);
          setSuburb(u.suburb);
          setCity(u.city);
          setProvince(u.province);
          setPostalCode(u.postalCode);
          return;
        }
      } catch {
        // Fallback below
      }

      if (active) {
        setIsAuthenticated(false);
        const guestLocal = getStoredProfile();
        if (guestLocal) {
          setSavedProfile(guestLocal);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const applySavedProfile = () => {
    if (!savedProfile) return;
    setFullName(savedProfile.fullName);
    setEmail(savedProfile.email);
    setPhone(savedProfile.phone);
    setStreetAddress(savedProfile.streetAddress);
    setSuburb(savedProfile.suburb);
    setCity(savedProfile.city);
    setProvince(savedProfile.province);
    setPostalCode(savedProfile.postalCode);
  };

  const shippingOption = getShippingOption(shippingId);
  const discount = initialCouponParam === "ACHU5" ? subtotal * 0.05 : 0;
  const total = Math.max(0, subtotal - discount + shippingOption.price);

  const handleOpenYoco = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (items.length === 0) {
      setFormError("Your cart is empty.");
      return;
    }
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setFormError("Please enter your full name, email address, and phone number.");
      return;
    }
    if (!shippingOption.isPickup && (!streetAddress.trim() || !city.trim() || !postalCode.trim())) {
      setFormError("Please complete your delivery street address, city, and postal code.");
      return;
    }
    if (!termsAccepted) {
      setFormError("Please accept the Terms and Conditions & Privacy Policy.");
      return;
    }

    setYocoOpen(true);
  };

  const handleCompleteTestPayment = async () => {
    setIsProcessing(true);

    const customer: CustomerProfile = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      streetAddress: shippingOption.isPickup
        ? shippingOption.description
        : streetAddress.trim(),
      suburb: suburb.trim(),
      city: city.trim(),
      province: province.trim(),
      postalCode: postalCode.trim(),
    };

    if (!isAuthenticated && saveGuestDetails) {
      saveStoredProfile(customer);
    }

    const orderNumber = generateOrderNumber();
    const record: OrderRecord = {
      orderNumber,
      createdAt: new Date().toISOString(),
      status: "Paid (Yoco Test Demo)",
      paymentMethod: yocoMethod,
      isGuestOrder: !isAuthenticated,
      customer,
      shipping: shippingOption,
      orderNote: addNoteChecked ? orderNote.trim() : "",
      items: [...items],
      subtotal,
      discount,
      shippingCost: shippingOption.price,
      total,
    };

    saveStoredOrder(record);

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
    } catch {
      // Local storage receipt still works
    }

    clearCart();
    router.push(`/order/confirmation?id=${encodeURIComponent(orderNumber)}`);
  };

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">
        Loading checkout...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="text-xs text-slate-400 flex items-center gap-2 mb-2">
            <Link href="/" className="hover:text-amber-400">
              Home
            </Link>
            <span>/</span>
            <Link href="/cart" className="hover:text-amber-400">
              Cart
            </Link>
            <span>/</span>
            <span className="text-amber-400 font-semibold">Checkout</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Secure Checkout</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {isAuthenticated
              ? `Signed in as ${email} · Express checkout ready`
              : "Guest checkout enabled · Free branch pickup or Courier Guy SA delivery"}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-emerald-400 font-semibold self-start sm:self-auto">
          <Lock className="w-4 h-4" />
          <span>256-bit Yoco Checkout Simulation</span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="text-sm text-slate-600">
            Add hardware to your cart before proceeding to checkout.
          </p>
          <Link
            href="/shop"
            className="inline-block px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm"
          >
            Return to Shop
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleOpenYoco}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 space-y-6">
            {savedProfile && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-slate-800">
                  <UserCheck className="w-5 h-5 text-amber-700 shrink-0" />
                  <span>
                    {isAuthenticated ? "Account details loaded for" : "Saved guest details for"}{" "}
                    <strong>{savedProfile.fullName}</strong> ({savedProfile.email})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={applySavedProfile}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Auto-fill Details
                </button>
              </div>
            )}

            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  1. Contact Information
                </h2>
                <span className="text-xs text-slate-500">
                  {isAuthenticated ? "Account Checkout" : "Guest Checkout"}
                </span>
              </div>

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
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+27 82 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {!isAuthenticated && (
                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={saveGuestDetails}
                    onChange={(e) => setSaveGuestDetails(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded"
                  />
                  <span>Remember my guest details on this browser</span>
                </label>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Delivery or Store Collection
              </h2>

              <div className="space-y-2.5">
                {SHIPPING_OPTIONS.map((opt) => {
                  const selected = shippingId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        selected
                          ? "border-amber-500 bg-amber-50/60"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={opt.id}
                          checked={selected}
                          onChange={() => setShippingId(opt.id)}
                          className="mt-1 accent-amber-600"
                        />
                        <div>
                          <div className="text-sm font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                            {opt.isPickup ? (
                              <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                            )}
                            <span>{opt.name}</span>
                            {opt.courierCode && (
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                                {opt.courierCode}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {opt.eta} · {opt.description}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-slate-900 shrink-0">
                        {opt.price === 0 ? "FREE" : formatZAR(opt.price)}
                      </span>
                    </label>
                  );
                })}
              </div>

              {!shippingOption.isPickup && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Street Address &amp; Unit *
                    </label>
                    <input
                      type="text"
                      required
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="e.g. 68 Villa Street, Unit 1"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                      placeholder="e.g. Sunnyside"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Province *
                    </label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="Gauteng">Gauteng</option>
                      <option value="Western Cape">Western Cape</option>
                      <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                      <option value="Eastern Cape">Eastern Cape</option>
                      <option value="Free State">Free State</option>
                      <option value="Limpopo">Limpopo</option>
                      <option value="Mpumalanga">Mpumalanga</option>
                      <option value="North West">North West</option>
                      <option value="Northern Cape">Northern Cape</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="e.g. 0002"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <h2 className="text-lg font-extrabold text-slate-900">
                3. Order Notes &amp; Payment
              </h2>

              <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addNoteChecked}
                  onChange={(e) => setAddNoteChecked(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
                <span>Add a note to your order (e.g., RAM upgrade or pickup time)</span>
              </label>

              {addNoteChecked && (
                <textarea
                  rows={3}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Special instructions for our workshop or courier..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              )}

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
                <div>
                  <div className="font-extrabold text-sky-700 text-lg tracking-tight">
                    YOCO
                  </div>
                  <p className="text-xs text-slate-600">
                    Pay securely with Visa, Mastercard, Apple Pay, or Google Pay (Demo Simulator).
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <CreditCard className="w-5 h-5 text-sky-700" />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-amber-500 rounded"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="text-amber-700 underline font-medium">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-amber-700 underline font-medium">
                    Privacy &amp; Refund Policy
                  </Link>
                  .
                </span>
              </label>

              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-base transition-colors shadow-sm cursor-pointer"
              >
                Place Order &amp; Pay {formatZAR(total)} via Yoco
              </button>
            </section>
          </div>

          <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 lg:sticky lg:top-28 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg border border-slate-200 p-1 bg-white shrink-0 flex items-center justify-center relative">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 line-clamp-2">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500">{item.condition}</div>
                  </div>
                  <div className="text-sm font-bold text-slate-900 shrink-0">
                    {formatZAR(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-200 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>Subtotal</span>
                <span className="font-semibold">{formatZAR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo (ACHU5)</span>
                  <span className="font-semibold">-{formatZAR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700">
                <span>{shippingOption.name}</span>
                <span className="font-semibold">
                  {shippingOption.price === 0 ? "FREE" : formatZAR(shippingOption.price)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2.5 border-t border-slate-200">
                <span>Total</span>
                <span>{formatZAR(total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>6-month warranty on refurbished computers · Test demo mode active</span>
            </div>
          </aside>
        </form>
      )}

      {yocoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-sky-600 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-wider opacity-85">
                  Hosted Payment Simulator
                </div>
                <div className="text-lg font-extrabold">Yoco · Achu &amp; Sons</div>
              </div>
              <button
                type="button"
                onClick={() => setYocoOpen(false)}
                className="p-1.5 rounded-lg hover:bg-sky-700"
                aria-label="Close Yoco payment modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-900 font-medium">
                Demo Mode: No real card will be charged. Submitting completes a test order.
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-sm text-slate-600">Amount Due</span>
                <span className="text-2xl font-extrabold text-slate-900">
                  {formatZAR(total)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "Yoco Card", label: "Card", icon: CreditCard },
                    { id: "Yoco Apple Pay", label: "Apple Pay", icon: Smartphone },
                    { id: "Yoco Google Pay", label: "Google Pay", icon: Smartphone },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = yocoMethod === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setYocoMethod(tab.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        active
                          ? "border-sky-600 bg-sky-50 text-sky-800"
                          : "border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {yocoMethod === "Yoco Card" ? (
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Test Card Number
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="4242  ••••  ••••  4242"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono text-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Expiry
                      </label>
                      <input
                        type="text"
                        readOnly
                        value="12 / 28"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        CVV
                      </label>
                      <input
                        type="text"
                        readOnly
                        value="424"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-700">
                  Simulated {yocoMethod.replace("Yoco ", "")} Express Wallet ready for{" "}
                  <strong>{formatZAR(total)}</strong>.
                </div>
              )}

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleCompleteTestPayment}
                className="w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isProcessing
                    ? "Saving Order..."
                    : `Complete Test Payment (${formatZAR(total)})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}