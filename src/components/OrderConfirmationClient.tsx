/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Printer,
  ShoppingBag,
} from "lucide-react";
import { formatZAR } from "@/lib/catalog";
import { getStoredOrderByNumber, type OrderRecord } from "@/lib/orders";

export function OrderConfirmationClient() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id") ?? "";
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (orderId) {
      setOrder(getStoredOrderByNumber(orderId) ?? null);
    }
    setLoaded(true);
  }, [orderId]);

  if (!loaded) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-600">
        Loading order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Order Receipt Not Found
        </h1>
        <p className="text-sm text-slate-600">
          We couldn&apos;t locate order{" "}
          <span className="font-mono font-bold">{orderId || "(unknown)"}</span> in this
          browser session.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/account"
            className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold"
          >
            View Order History
          </Link>
          <Link
            href="/shop"
            className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const whatsappUrl = `https://wa.me/27810519223?text=${encodeURIComponent(
    `Hi Achu & Sons, I placed test order ${order.orderNumber} (${formatZAR(
      order.total
    )}) via ${order.shipping.name}.`
  )}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 shrink-0" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {order.status}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Thank You, {order.customer.fullName}!
            </h1>
            <p className="text-sm text-slate-700 mt-1">
              Order Number:{" "}
              <span className="font-mono font-bold text-slate-900">
                {order.orderNumber}
              </span>{" "}
              · Paid via {order.paymentMethod}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 text-sm font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Print Receipt</span>
        </button>
      </div>

      {/* Customer & Fulfillment Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Customer Details
          </h2>
          <p className="font-bold text-slate-900">{order.customer.fullName}</p>
          <p className="text-sm text-slate-600">{order.customer.email}</p>
          <p className="text-sm text-slate-600">{order.customer.phone}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Delivery / Collection
          </h2>
          <p className="font-bold text-slate-900 inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-amber-600" />
            <span>{order.shipping.name}</span>
          </p>
          <p className="text-xs text-slate-600">{order.shipping.eta}</p>
          {order.shipping.isPickup ? (
            <p className="text-sm text-slate-700">{order.shipping.description}</p>
          ) : (
            <p className="text-sm text-slate-700">
              {order.customer.streetAddress}
              {order.customer.suburb ? `, ${order.customer.suburb}` : ""},{" "}
              {order.customer.city}, {order.customer.province}{" "}
              {order.customer.postalCode}
            </p>
          )}
        </div>
      </div>

      {order.orderNote && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-slate-800">
          <strong>Order Note:</strong> {order.orderNote}
        </div>
      )}

      {/* Items */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-900 text-sm">
          Hardware Ordered
        </div>
        <div className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 object-contain rounded-lg border border-slate-200 p-1 bg-white shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 text-sm">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    Qty: {item.quantity} × {formatZAR(item.price)}
                  </div>
                </div>
              </div>
              <div className="font-bold text-slate-900 text-sm shrink-0">
                {formatZAR(item.price * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-2 text-sm">
          <div className="flex justify-between text-slate-700">
            <span>Subtotal</span>
            <span>{formatZAR(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>-{formatZAR(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-700">
            <span>Shipping / Collection</span>
            <span>
              {order.shippingCost === 0 ? "FREE" : formatZAR(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2 border-t border-slate-200">
            <span>Total Paid</span>
            <span>{formatZAR(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Share Order on WhatsApp</span>
        </a>

        <div className="flex items-center gap-3">
          <Link
            href="/account"
            className="px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm"
          >
            Order History
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
}