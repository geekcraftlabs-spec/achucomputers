import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  HardDrive,
  Headphones,
  Laptop,
  MapPin,
  Monitor,
  Printer,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import {
  CATEGORIES,
  getAllProducts,
  getCategoryCounts,
  type CategorySlug,
} from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

const CATEGORY_ICONS: Record<CategorySlug, React.ReactNode> = {
  laptops: <Laptop className="w-6 h-6 text-amber-600" />,
  desktops: <Cpu className="w-6 h-6 text-amber-600" />,
  monitors: <Monitor className="w-6 h-6 text-amber-600" />,
  "printers-pos": <Printer className="w-6 h-6 text-amber-600" />,
  components: <HardDrive className="w-6 h-6 text-amber-600" />,
  accessories: <Headphones className="w-6 h-6 text-amber-600" />,
};

export default function HomePage() {
  const allProducts = getAllProducts();
  const categoryCounts = getCategoryCounts();

  // Pick distinct products for Popular Deals and New Arrivals (no duplicate rows)
  const popularProducts = allProducts
    .filter((p) => p.inStock && (p.onSale || p.category === "desktops" || p.category === "laptops"))
    .slice(0, 4);

  const popularIds = new Set(popularProducts.map((p) => p.id));

  const newArrivals = allProducts
    .filter((p) => p.inStock && !popularIds.has(p.id))
    .slice(0, 8);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Grade-A Refurbished &amp; New Hardware · 6-Month Warranty</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Your Trusted Johannesburg Hub for{" "}
                <span className="text-amber-400">Laptops, Desktops &amp; IT Parts</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Shop {allProducts.length}+ tested computers, monitors, SSDs, RAM,
                chargers, and POS hardware at unbeatable prices. Collect free in
                Marshalltown CBD or Panorama Flea Market, or ship nationwide with
                The Courier Guy.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-base transition-colors shadow-lg"
                >
                  <span>Shop All Hardware</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/shop?condition=Refurbished+Grade+A"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-sm sm:text-base transition-colors"
                >
                  <span>Browse Refurbished Deals</span>
                </Link>
              </div>
            </div>

            {/* Right Featured Hardware Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Why Buy From Achu &amp; Sons
                  </span>
                  <span className="text-xs text-slate-300 bg-slate-900 px-2.5 py-1 rounded-full">
                    {allProducts.length} Live Items
                  </span>
                </div>

                <ul className="space-y-3.5 text-sm text-slate-200">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-white">Bench-Tested by Technicians</div>
                      <div className="text-xs text-slate-400">
                        Every refurbished PC, SSD, and laptop is stress-tested before sale.
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-white">Bulk Office &amp; School Quotes</div>
                      <div className="text-xs text-slate-400">
                        Full desktop sets (Tower + 20&quot; Monitor + Peripherals) ready to deploy.
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-white">Two Convenient JHB Branches</div>
                      <div className="text-xs text-slate-400">
                        Swart Building (26 Von Brandis St) &amp; Panorama Flea Market.
                      </div>
                    </div>
                  </li>
                </ul>

                <div className="pt-2 border-t border-slate-700 flex items-center justify-between text-xs text-slate-300">
                  <span>Need help choosing parts?</span>
                  <a
                    href="https://wa.me/27810519223"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-400 hover:underline"
                  >
                    WhatsApp 081 051 9223 →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">6-Month Warranty</div>
              <div className="text-xs text-slate-500">On Grade-A refurbished systems</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">The Courier Guy</div>
              <div className="text-xs text-slate-500">Nationwide tracked SA delivery</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Free Branch Pickup</div>
              <div className="text-xs text-slate-500">Marshalltown CBD &amp; Panorama</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Yoco Secure Pay</div>
              <div className="text-xs text-slate-500">Card, Apple Pay &amp; Google Pay</div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean 6-Category Grid (Replaces empty CATEGORIES block on live site) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Organized cleanly so you find the exact hardware or spare part in seconds.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1 shrink-0"
          >
            <span>View all {allProducts.length} items</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-xl border border-slate-200 hover:border-amber-400 p-5 flex items-start gap-4 shadow-xs hover:shadow-md transition-all"
            >
              <div className="p-3 rounded-xl bg-amber-50 group-hover:bg-amber-100 transition-colors shrink-0">
                {CATEGORY_ICONS[cat.slug]}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                    {cat.shortName}
                  </h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {categoryCounts[cat.slug]}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Deals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              This Week&apos;s Popular Deals
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Top-selling full desktop bundles, business laptops, and discounted stock.
            </p>
          </div>
          <Link
            href="/shop?sale=true"
            className="text-sm font-semibold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1 shrink-0"
          >
            <span>See all specials</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals (Distinct items, zero duplicates) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Latest Hardware in Stock
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Freshly arrived printers, POS equipment, storage drives, and components.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1 shrink-0"
          >
            <span>Explore full catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Two Johannesburg Branches Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Walk-In &amp; Collection Stores
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Visit Our Technicians In-Store
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Need an SSD upgrade, RAM installation, or want to inspect a refurbished
              laptop in person? Visit either of our Johannesburg branches for fast
              advice and free order collection.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/contact"
                className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
              >
                Directions &amp; Contact
              </Link>
              <Link
                href="/about"
                className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-sm transition-colors"
              >
                About Achu &amp; Sons
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-amber-400 font-bold text-sm">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Marshalltown CBD</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Swart Building, 26 Von Brandis St, Marshalltown, Johannesburg, 2001
              </p>
              <p className="text-xs text-slate-400 pt-1">
                Mon–Fri: 08:30 – 17:00 · Sat: 08:30 – 14:00
              </p>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-amber-400 font-bold text-sm">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Panorama Flea Market</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Panorama Flea Market, Mulbarton / Klipriver Dr, Johannesburg South
              </p>
              <p className="text-xs text-slate-400 pt-1">
                Sat, Sun &amp; Public Holidays: 09:00 – 16:00
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}