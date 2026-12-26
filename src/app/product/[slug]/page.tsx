import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getProductBySlug,
  getProductsByCategory,
} from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export async function generateStaticParams() {
  const seen = new Set<string>();
  const params: { slug: string }[] = [];
  for (const product of getAllProducts()) {
    if (!seen.has(product.slug)) {
      seen.add(product.slug);
      params.push({ slug: product.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description:
      product.descriptionText.slice(0, 155) ||
      `${product.name} available at Achu & Sons Computer Complex Johannesburg.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = getProductsByCategory(product.category)
    .filter((p) => p.id !== product.id && p.inStock)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb */}
      <nav className="text-xs sm:text-sm text-slate-500 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-amber-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-amber-600">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-amber-600"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate max-w-xs sm:max-w-md">
          {product.name}
        </span>
      </nav>

      <ProductDetailClient product={product} />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">
              More in {product.categoryName}
            </h2>
            <Link
              href={`/shop?category=${product.category}`}
              className="text-sm font-semibold text-amber-700 hover:text-amber-800"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}