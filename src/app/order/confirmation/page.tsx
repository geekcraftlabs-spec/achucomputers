import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrderConfirmationClient } from "@/components/OrderConfirmationClient";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description: "Your Achu & Sons Computer Complex order confirmation and receipt.",
};

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-600">
          Loading order confirmation...
        </div>
      }
    >
      <OrderConfirmationClient />
    </Suspense>
  );
}