/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  CheckCircle2,
  Cpu,
  MapPin,
  ShieldCheck,
  Store,
  Wrench,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Achu & Sons Computer Complex in Marshalltown CBD and Panorama Flea Market, Johannesburg.",
};

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Hero Banner */}
      <section className="bg-slate-900 text-white rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            About Achu &amp; Sons Computer Complex
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Reliable Computing Solutions at Unbeatable Johannesburg Prices
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Based in Johannesburg CBD with a weekend presence at Panorama Flea
            Market, Achu &amp; Sons Computer Complex supplies affordable new and
            Grade-A refurbished laptops, desktops, monitors, printers, POS hardware,
            and replacement parts for homes, students, and businesses across South
            Africa.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
            >
              Browse Our Stock
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-sm transition-colors"
            >
              Contact &amp; Directions
            </Link>
          </div>
        </div>

        <div className="lg:col-span-4 flex justify-center">
          <div className="bg-white rounded-2xl p-6 shadow-lg flex flex-col items-center text-center space-y-2 max-w-xs w-full">
            <img
              src="/logo.png"
              alt="Achu & Sons Computer Complex"
              className="w-28 h-28 object-contain"
            />
            <div className="text-slate-900 font-extrabold text-base">
              Achu &amp; Sons Computer Complex
            </div>
            <div className="text-xs text-slate-500">
              Marshalltown CBD · Panorama Flea Market
            </div>
          </div>
        </div>
      </section>

      {/* Hardware Assembly & Testing Standards */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold text-slate-900">
            How Every System Is Prepared &amp; Tested
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Refurbished should never mean unreliable. Every desktop, laptop, and
            component goes through a structured bench checklist before hitting our
            shelves.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 w-fit">
              <Wrench className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              Hardware Assembly &amp; Upgrades
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              From upgrading SFF desktops with fast SATA/NVMe SSDs and DDR4 RAM to
              assembling full monitor-keyboard-tower bundles for offices and schools.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 w-fit">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              Bench-Tested Components
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              SSDs, RAM modules, power supplies, ports, and thermal cooling are
              checked for 95–100% health and stability prior to sale.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 w-fit">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              6-Month Refurbished Warranty
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Eligible Grade-A refurbished systems include a 6-month hardware warranty
              and direct support from our Johannesburg workshop team.
            </p>
          </div>
        </div>
      </section>

      {/* Two Branches */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
          <div className="inline-flex items-center gap-2 text-amber-700 font-bold text-sm">
            <Store className="w-5 h-5" />
            <span>Main Store — Marshalltown CBD</span>
          </div>
          <p className="text-slate-900 font-semibold">
            Swart Building, 26 Von Brandis St, Marshalltown, Johannesburg, 2001
          </p>
          <ul className="space-y-1.5 text-sm text-slate-600">
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Full walk-in showroom, spares counter &amp; bulk order pickup</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>Mon–Fri: 08:30 – 17:00 · Sat: 08:30 – 14:00</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
          <div className="inline-flex items-center gap-2 text-amber-700 font-bold text-sm">
            <Store className="w-5 h-5" />
            <span>Weekend Branch — Panorama Flea Market</span>
          </div>
          <p className="text-slate-900 font-semibold">
            Panorama Flea Market, Mulbarton / Klipriver Dr, Johannesburg South
          </p>
          <ul className="space-y-1.5 text-sm text-slate-600">
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Weekend deals on laptops, monitors, chargers &amp; accessories</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>Sat, Sun &amp; Public Holidays: 09:00 – 16:00</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}