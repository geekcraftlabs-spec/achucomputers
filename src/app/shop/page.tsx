import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CATEGORIES, getAllProducts } from "@/lib/catalog";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop All Hardware",
  description:
    "Browse 300+ laptops, desktops, monitors, POS systems, SSDs, RAM, and computer accessories at Achu & Sons Computer Complex.",
};

export default function ShopPage() {
  const products = getAllProducts();

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600">
          Loading hardware catalog...
        </div>
      }
    >
      <ShopCatalogClient products={products} categories={CATEGORIES} />
    </Suspense>
  );
}