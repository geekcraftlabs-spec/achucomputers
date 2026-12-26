import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms, Warranty & Refund Policy",
  description:
    "Warranty, return, refund, and courier terms for Achu & Sons Computer Complex.",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8">
        <nav className="text-xs text-slate-400 flex items-center gap-2 mb-2">
          <Link href="/" className="hover:text-amber-400">
            Home
          </Link>
          <span>/</span>
          <span className="text-amber-400 font-semibold">
            Terms &amp; Warranty Policy
          </span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          Terms, Warranty &amp; Return Policy
        </h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            1. 6-Month Refurbished Hardware Warranty
          </h2>
          <p>
            Refurbished desktops and laptops sold as Grade-A carry a 6-month carry-in
            hardware warranty covering internal component defects (motherboard, CPU,
            RAM, and original storage). Physical damage, liquid spills, power surge
            damage, and software/OS corruption are excluded.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            2. Returns &amp; Exchanges (7 Days)
          </h2>
          <p>
            Items may be returned or exchanged within 7 calendar days of purchase or
            courier delivery if defective on arrival or unused in original condition
            with all accessories and invoice/order reference.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            3. Branch Collection &amp; Courier Guy Delivery
          </h2>
          <p>
            Free collection is available from Swart Building (26 Von Brandis St,
            Marshalltown) or Panorama Flea Market. Nationwide courier orders are
            dispatched via The Courier Guy with tracking details sent upon dispatch.
          </p>
        </section>
      </div>
    </div>
  );
}