/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatZAR } from "@/lib/catalog";
import {
  SHIPPING_OPTIONS,
  getShippingOption,
  type ShippingMethodId,
} from "@/lib/orders";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, isHydrated } = useCart();
  const [selectedShipping, setSelectedShipping] =
    useState<ShippingMethodId>("tcg-lpf");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string>("");

  const shippingOption = getShippingOption(selectedShipping);
  const discount = appliedCoupon === "ACHU5" ? subtotal * 0.05 : 0;
  const estimatedTotal = Math.max(0, subtotal - discount + shippingOption.price);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === "ACHU5") {
      setAppliedCoupon("ACHU5");
      setCouponMessage("5% discount (ACHU5) applied to your hardware subtotal.");
    } else {
      setAppliedCoupon(null);
      setCouponMessage("Coupon not recognized. Try ACHU5 for a 5% demo discount.");
    }
  };

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-slate-600">
        Loading your shopping cart...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="text-xs text-slate-400 flex items-center gap-2 mb-2">
            <Link href="/" className="hover:text-amber-400">
              Home
            </Link>
            <span>/</span>
            <span className="text-amber-400 font-semibold">Cart</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Your Shopping Cart</h1>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-amber-400 hover:text-amber-300"
        >
          ← Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Your cart is currently empty
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Explore our range of tested laptops, full desktop bundles, monitors,
            printers, and storage upgrades.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-colors"
          >
            <span>Browse Hardware</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Line Items */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-200 overflow-hidden shadow-xs">
            <div className="hidden sm:grid grid-cols-12 px-6 py-3.5 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <div className="col-span-7">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {items.map((item) => (
              <div
                key={item.id}
                className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
              >
                <div className="sm:col-span-7 flex items-center gap-4 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    className="w-20 h-20 rounded-xl border border-slate-200 bg-white p-2 shrink-0 flex items-center justify-center"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </Link>
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-bold text-slate-900 hover:text-amber-600 text-sm sm:text-base line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {item.condition} · SKU: {item.sku}
                    </div>
                    <div className="text-sm font-semibold text-slate-800">
                      {formatZAR(item.price)} each
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-3 flex items-center sm:justify-center gap-3">
                  <div className="inline-flex items-center border border-slate-300 rounded-lg">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 text-slate-700 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                      aria-label={`Decrease quantity for ${item.name}`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3.5 text-sm font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 text-slate-700 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                      aria-label={`Increase quantity for ${item.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="sm:col-span-2 text-right font-extrabold text-slate-900 text-base">
                  {formatZAR(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Cart Totals Sidebar */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs">
            <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-600" />
                <span>Promo Code (Try ACHU5)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className="text-xs text-slate-600">{couponMessage}</p>
              )}
            </form>

            {/* Shipping Estimate Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Estimate Shipping / Collection
              </label>
              <select
                value={selectedShipping}
                onChange={(e) =>
                  setSelectedShipping(e.target.value as ShippingMethodId)
                }
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                aria-label="Estimate shipping option"
              >
                {SHIPPING_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} — {opt.price === 0 ? "FREE" : formatZAR(opt.price)}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500">{shippingOption.eta}</p>
            </div>

            {/* Breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-slate-200 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>Subtotal</span>
                <span className="font-semibold">{formatZAR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount (ACHU5)</span>
                  <span className="font-semibold">-{formatZAR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700">
                <span>{shippingOption.isPickup ? "Collection" : "Courier"}</span>
                <span className="font-semibold">
                  {shippingOption.price === 0
                    ? "FREE"
                    : formatZAR(shippingOption.price)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2.5 border-t border-slate-200">
                <span>Estimated Total</span>
                <span>{formatZAR(estimatedTotal)}</span>
              </div>
            </div>

            <Link
              href={`/checkout?shipping=${selectedShipping}${
                appliedCoupon ? `&coupon=${appliedCoupon}` : ""
              }`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-base transition-colors shadow-xs"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Secure Card, Apple Pay &amp; Google Pay via Yoco</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}