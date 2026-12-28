/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  MapPin,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";
import { useCart } from "@/context/CartContext";

interface HeaderUser {
  fullName: string;
  email: string;
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openDrawer } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [desktopCatsOpen, setDesktopCatsOpen] = useState(false);
  const [authUser, setAuthUser] = useState<HeaderUser | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchAuthUser() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (active) {
          setAuthUser(data.user ?? null);
        }
      } catch {
        // Ignore network errors
      }
    }

    fetchAuthUser();

    const handleAuthChange = () => {
      fetchAuthUser();
    };
    window.addEventListener("achu-auth-changed", handleAuthChange);

    return () => {
      active = false;
      window.removeEventListener("achu-auth-changed", handleAuthChange);
    };
  }, [pathname]);

  const firstName = authUser?.fullName?.trim().split(/\s+/)[0] || "";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  const navLinkClass = (href: string) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `text-sm font-medium transition-colors whitespace-nowrap ${
      active
        ? "text-amber-600 font-semibold"
        : "text-slate-700 hover:text-amber-600"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-xs">
      {/* Top Store Utility Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                Marshalltown (26 Von Brandis St) &amp; Panorama Flea Market
              </span>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-5 shrink-0">
            <a
              href="tel:+27109805194"
              className="inline-flex items-center gap-1.5 hover:text-amber-400 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>(+27) 010 980 5194</span>
            </a>
            <a
              href="mailto:info@achucomputer.co.za"
              className="hover:text-amber-400 transition-colors"
            >
              info@achucomputer.co.za
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-18 flex items-center justify-between gap-3">
          {/* Left: Mobile Menu Button + Brand Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 group"
            >
              <img
                src="/logo.png"
                alt="Achu & Sons Computer Complex logo"
                className="h-10 w-10 sm:h-11 sm:w-11 object-contain shrink-0"
              />
              <div className="leading-tight min-w-0">
                <span className="block text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate group-hover:text-amber-600 transition-colors">
                  Achu &amp; Sons
                </span>
                <span className="block text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                  Computer Complex
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Clean 5-Item Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            <Link href="/" className={navLinkClass("/")}>
              Home
            </Link>
            <Link href="/shop" className={navLinkClass("/shop")}>
              Shop All
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setDesktopCatsOpen(true)}
              onMouseLeave={() => setDesktopCatsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDesktopCatsOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-amber-600 transition-colors py-2"
                aria-expanded={desktopCatsOpen}
              >
                <span>Categories</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {desktopCatsOpen && (
                <div className="absolute left-0 top-full pt-1 w-72 z-50">
                  <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-2">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/shop?category=${cat.slug}`}
                        onClick={() => setDesktopCatsOpen(false)}
                        className="block px-3 py-2.5 rounded-lg hover:bg-amber-50 transition-colors"
                      >
                        <div className="text-sm font-semibold text-slate-900">
                          {cat.shortName}
                        </div>
                        <div className="text-xs text-slate-500 line-clamp-1">
                          {cat.description}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/about" className={navLinkClass("/about")}>
              About Us
            </Link>
            <Link href="/contact" className={navLinkClass("/contact")}>
              Contact
            </Link>
          </nav>

          {/* Right: Desktop Search + Account + Cart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center bg-slate-100 border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-amber-500 focus-within:bg-white transition-all"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search laptops, SSDs, RAM..."
                className="w-48 xl:w-64 px-3 py-1.5 text-sm bg-transparent text-slate-900 placeholder:text-slate-500 focus:outline-none"
                aria-label="Search hardware products"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold transition-colors"
                aria-label="Submit search"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <Link
              href="/account"
              title={authUser ? `Signed in as ${authUser.email}` : "Sign in or create account"}
              className={`inline-flex items-center gap-2 px-2.5 py-2 rounded-lg transition-colors ${
                authUser
                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
              aria-label={authUser ? `Account signed in as ${authUser.fullName}` : "Customer account"}
            >
              <span className="relative inline-flex">
                <User className="w-5 h-5" />
                {authUser && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="hidden xl:inline text-sm font-medium">
                {authUser ? firstName : "Account"}
              </span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
              aria-label={`Open cart with ${itemCount} items`}
            >
              <ShoppingCart className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-slate-950 text-xs font-bold">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Row */}
        <form onSubmit={handleSearchSubmit} className="md:hidden pb-3">
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-amber-500 focus-within:bg-white">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search laptops, desktops, SSDs..."
              className="flex-1 min-w-0 px-3 py-2 text-sm bg-transparent text-slate-900 placeholder:text-slate-500 focus:outline-none"
              aria-label="Search products on mobile"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shrink-0"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Achu & Sons"
                  className="h-9 w-9 object-contain"
                />
                <div>
                  <span className="font-bold text-sm block">Achu &amp; Sons Menu</span>
                  {authUser && (
                    <span className="text-[11px] text-emerald-400 inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                      Signed in as {firstName}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
              >
                Home
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
              >
                Shop All Hardware
              </Link>

              <div>
                <button
                  type="button"
                  onClick={() => setMobileCatsOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileCatsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileCatsOpen && (
                  <div className="pl-4 mt-1 space-y-1 border-l-2 border-amber-400 ml-3">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/shop?category=${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-amber-50 hover:text-amber-700"
                      >
                        {cat.shortName}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
              >
                Contact &amp; Branches
              </Link>
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
              >
                <span>{authUser ? `My Account (${firstName})` : "My Account / Sign In"}</span>
                {authUser && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                )}
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-amber-50"
              >
                View Cart ({itemCount})
              </Link>
            </nav>

            <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-600 space-y-1.5">
              <div className="font-semibold text-slate-900">Need direct help?</div>
              <a href="tel:+27109805194" className="block hover:text-amber-600">
                Landline: (+27) 010 980 5194
              </a>
              <a
                href="https://wa.me/27810519223"
                target="_blank"
                rel="noopener noreferrer"
                className="block font-semibold text-emerald-700 hover:underline"
              >
                WhatsApp: 081 051 9223
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}