import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy (POPIA)",
  description:
    "How Achu & Sons Computer Complex handles customer contact and delivery data.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8">
        <nav className="text-xs text-slate-400 flex items-center gap-2 mb-2">
          <Link href="/" className="hover:text-amber-400">
            Home
          </Link>
          <span>/</span>
          <span className="text-amber-400 font-semibold">Privacy Policy</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Privacy Policy</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            1. Information We Collect
          </h2>
          <p>
            In compliance with South Africa&apos;s POPIA guidelines, Achu &amp; Sons
            Computer Complex collects only the contact and delivery details required
            to fulfill hardware orders, arrange Courier Guy shipping, and provide
            warranty support.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            2. Payment Security
          </h2>
          <p>
            Card, Apple Pay, and Google Pay transactions on the production store are
            processed via Yoco&apos;s encrypted checkout. Achu &amp; Sons never stores
            raw card numbers on our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            3. Contact for Data Requests
          </h2>
          <p>
            Email{" "}
            <a
              href="mailto:info@achucomputer.co.za"
              className="text-amber-700 font-semibold underline"
            >
              info@achucomputer.co.za
            </a>{" "}
            or call (+27) 010 980 5194 for any data update or deletion request.
          </p>
        </section>
      </div>
    </div>
  );
}