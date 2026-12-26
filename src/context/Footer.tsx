/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Achu & Sons Computer Complex"
                className="h-11 w-11 object-contain bg-white rounded-lg p-1"
              />
              <div>
                <h3 className="text-white font-bold text-base leading-tight">
                  Achu &amp; Sons Computer Complex
                </h3>
                <p className="text-xs text-amber-400 font-medium">
                  Johannesburg Hardware Specialists
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Affordable new and Grade-A refurbished laptops, desktops, monitors,
              printers, POS hardware, and PC components for home and business use
              across South Africa.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>6-Month Warranty on Refurbished PCs</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-amber-400 transition-colors">
                  Shop All Hardware
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-amber-400 transition-colors">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-amber-400 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-400 transition-colors">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Clean Categories */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="hover:text-amber-400 transition-colors"
                  >
                    {cat.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Store Branches & Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Visit or Call Us
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="tel:+27109805194"
                  className="inline-flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>(+27) 010 980 5194</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@achucomputer.co.za"
                  className="inline-flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                  <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>info@achucomputer.co.za</span>
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">Marshalltown Branch</div>
                  <div className="text-xs text-slate-400">
                    Swart Building, 26 Von Brandis St, Marshalltown, Johannesburg, 2001
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-white">Panorama Branch</div>
                  <div className="text-xs text-slate-400">
                    Panorama Flea Market, Mulbarton / Klipriver Dr, Johannesburg
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Payment Strip */}
      <div className="border-t border-slate-800 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Achu &amp; Sons Computer Complex. All rights reserved.
          </p>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-medium">
              Yoco Secure Pay
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-medium">
              The Courier Guy
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-medium">
              Free Store Pickup
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}