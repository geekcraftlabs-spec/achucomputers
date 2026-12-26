"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  BranchLocation,
  CategoryInfo,
  CategorySlug,
  Product,
  ProductCondition,
} from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

interface ShopCatalogClientProps {
  products: Product[];
  categories: CategoryInfo[];
}

type PriceRangeKey = "all" | "under-1000" | "1000-3000" | "3000-6000" | "6000-plus";
type SortKey = "featured" | "price-asc" | "price-desc" | "name-asc";

const ITEMS_PER_PAGE = 24;

export function ShopCatalogClient({
  products,
  categories,
}: ShopCatalogClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlCategory = (searchParams.get("category") ?? "all") as CategorySlug | "all";
  const urlQuery = searchParams.get("q") ?? "";
  const urlCondition = searchParams.get("condition") ?? "all";
  const urlSale = searchParams.get("sale") === "true";

  const [localSearch, setLocalSearch] = useState(urlQuery);
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedBranch, setSelectedBranch] = useState<BranchLocation | "all">("all");
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const activeCategoryInfo = categories.find((c) => c.slug === urlCategory);

  // Sync URL query params cleanly without setState in useEffect
  const updateUrlParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === "all" || value === "false") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    setCurrentPage(1);
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleLocalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrlParam("q", localSearch.trim() || null);
  };

  const resetAllFilters = () => {
    setLocalSearch("");
    setSelectedBrand("all");
    setSelectedBranch("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("featured");
    setCurrentPage(1);
    router.replace(pathname, { scroll: false });
  };

  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      if (urlCategory !== "all" && p.category !== urlCategory) continue;
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([brand, count]) => ({ brand, count }));
  }, [products, urlCategory]);

  const conditions: ProductCondition[] = [
    "New",
    "New Open Box",
    "Refurbished Grade A",
    "Used / Tested",
  ];

  const filteredProducts = useMemo(() => {
    const q = urlQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (urlCategory !== "all" && p.category !== urlCategory) return false;
      if (urlCondition !== "all" && p.condition !== urlCondition) return false;
      if (urlSale && !p.onSale) return false;
      if (selectedBrand !== "all" && p.brand !== selectedBrand) return false;
      if (selectedBranch !== "all" && !p.branches.includes(selectedBranch)) return false;
      if (inStockOnly && !p.inStock) return false;

      if (priceRange === "under-1000" && p.price >= 1000) return false;
      if (priceRange === "1000-3000" && (p.price < 1000 || p.price > 3000)) return false;
      if (priceRange === "3000-6000" && (p.price < 3000 || p.price > 6000)) return false;
      if (priceRange === "6000-plus" && p.price < 6000) return false;

      if (q) {
        const haystack = `${p.name} ${p.brand} ${p.sku} ${p.categoryName} ${p.descriptionText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "name-asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Featured: in-stock items first
      sorted.sort((a, b) => Number(b.inStock) - Number(a.inStock));
    }

    return sorted;
  }, [
    products,
    urlCategory,
    urlCondition,
    urlSale,
    urlQuery,
    selectedBrand,
    selectedBranch,
    inStockOnly,
    priceRange,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const FilterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-900 text-base">Filters</h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedBrand("all");
              updateUrlParam("category", null);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              urlCategory === "all"
                ? "bg-amber-500 text-slate-950 font-bold"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            All Products ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            const active = urlCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSelectedBrand("all");
                  updateUrlParam("category", cat.slug);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                  active
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-700 hover:bg-slate-100 font-medium"
                }`}
              >
                <span className="truncate">{cat.shortName}</span>
                <span className="text-xs opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Condition */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Condition
        </h3>
        <select
          value={urlCondition}
          onChange={(e) => updateUrlParam("condition", e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label="Filter by condition"
        >
          <option value="all">All Conditions</option>
          {conditions.map((cond) => (
            <option key={cond} value={cond}>
              {cond}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Brand
        </h3>
        <select
          value={selectedBrand}
          onChange={(e) => {
            setSelectedBrand(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label="Filter by brand"
        >
          <option value="all">All Brands</option>
          {availableBrands.map((b) => (
            <option key={b.brand} value={b.brand}>
              {b.brand} ({b.count})
            </option>
          ))}
        </select>
      </div>

      {/* Branch Availability */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Branch Stock
        </h3>
        <select
          value={selectedBranch}
          onChange={(e) => {
            setSelectedBranch(e.target.value as BranchLocation | "all");
            setCurrentPage(1);
          }}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label="Filter by branch"
        >
          <option value="all">Any JHB Branch</option>
          <option value="Marshalltown CBD">Marshalltown CBD</option>
          <option value="Panorama Flea Market">Panorama Flea Market</option>
        </select>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Price Range
        </h3>
        <select
          value={priceRange}
          onChange={(e) => {
            setPriceRange(e.target.value as PriceRangeKey);
            setCurrentPage(1);
          }}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label="Filter by price range"
        >
          <option value="all">Any Price</option>
          <option value="under-1000">Under R 1 000</option>
          <option value="1000-3000">R 1 000 – R 3 000</option>
          <option value="3000-6000">R 3 000 – R 6 000</option>
          <option value="6000-plus">R 6 000+</option>
        </select>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-slate-200">
        <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setCurrentPage(1);
            }}
            className="w-4 h-4 accent-amber-500 rounded"
          />
          <span>In Stock Only</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={urlSale}
            onChange={(e) => updateUrlParam("sale", e.target.checked ? "true" : null)}
            className="w-4 h-4 accent-amber-500 rounded"
          />
          <span>On Sale / Promotion</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb & Active Category Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 space-y-2">
        <nav className="text-xs text-slate-400 flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-amber-400">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-amber-400">
            Shop
          </Link>
          {activeCategoryInfo && (
            <>
              <span>/</span>
              <span className="text-amber-400 font-semibold">
                {activeCategoryInfo.shortName}
              </span>
            </>
          )}
        </nav>

        <h1 className="text-2xl sm:text-3xl font-extrabold">
          {activeCategoryInfo ? activeCategoryInfo.name : "All Computer Hardware & Parts"}
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          {activeCategoryInfo
            ? activeCategoryInfo.description
            : "Filter by category, condition, brand, branch stock, or price range."}
        </p>
      </div>

      {/* Main Grid: Sidebar + Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sticky Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-xl border border-slate-200 p-5 sticky top-28 shadow-xs">
          {FilterPanelContent}
        </aside>

        {/* Product Results Column */}
        <div className="lg:col-span-9 space-y-5">
          {/* Toolbar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                <span>Filters</span>
              </button>

              <p className="text-sm text-slate-600">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {filteredProducts.length === 0
                    ? 0
                    : (safePage - 1) * ITEMS_PER_PAGE + 1}
                  –
                  {Math.min(safePage * ITEMS_PER_PAGE, filteredProducts.length)}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-900">
                  {filteredProducts.length}
                </span>{" "}
                results
                {urlQuery && (
                  <span>
                    {" "}
                    for &ldquo;<span className="font-semibold">{urlQuery}</span>&rdquo;
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <form onSubmit={handleLocalSearchSubmit} className="flex items-center">
                <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-slate-50 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500">
                  <input
                    type="search"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    placeholder="Refine search..."
                    className="w-40 sm:w-48 px-3 py-1.5 text-sm bg-transparent focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-2 bg-slate-200 hover:bg-amber-500 text-slate-800 transition-colors"
                    aria-label="Refine catalog search"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </form>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured &amp; In Stock</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {paginatedProducts.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-4">
              <p className="text-lg font-bold text-slate-900">
                No matching hardware found
              </p>
              <p className="text-sm text-slate-600">
                Try clearing one of your active filters or searching a broader term like
                &ldquo;i5&rdquo;, &ldquo;SSD&rdquo;, or &ldquo;Dell&rdquo;.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 flex-wrap">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                .filter(
                  (page) =>
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - safePage) <= 2
                )
                .map((page, index, arr) => {
                  const prev = arr[index - 1];
                  return (
                    <React.Fragment key={page}>
                      {prev && page - prev > 1 && (
                        <span className="px-2 text-slate-400">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentPage(page);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`min-w-9 h-9 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                          page === safePage
                            ? "bg-slate-900 text-white"
                            : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {page}
                      </button>
                    </React.Fragment>
                  );
                })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Slide-Over */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <span className="font-bold text-slate-900">Filter Hardware</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanelContent}
          </div>
        </div>
      )}
    </div>
  );
}