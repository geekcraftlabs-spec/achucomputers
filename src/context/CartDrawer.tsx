/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatZAR } from "@/lib/catalog";

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={closeDrawer}
      />

      <aside
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        aria-label="Shopping cart drawer"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-base">
              Your Cart ({itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Your cart is empty</p>
                <p className="text-sm text-slate-500 mt-1">
                  Browse refurbished laptops, desktops, monitors, and storage.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="inline-block px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm transition-colors"
              >
                Browse Hardware
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 pb-4 border-b border-slate-100"
              >
                <Link
                  href={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="w-20 h-20 rounded-lg border border-slate-200 bg-white p-1.5 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="text-sm font-semibold text-slate-900 hover:text-amber-600 line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {item.condition} · {item.categoryName}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-1">
                    {formatZAR(item.price)}
                  </div>

                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-slate-300 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-l-lg"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-semibold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-r-lg"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-base font-bold text-slate-900">
              <span>Subtotal</span>
              <span>{formatZAR(subtotal)}</span>
            </div>
            <p className="text-xs text-slate-500">
              Free collection at Marshalltown CBD / Panorama, or Courier Guy delivery calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="text-center px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="text-center px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}