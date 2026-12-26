/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { Check, MessageCircle, ShoppingCart } from "lucide-react";
import { formatZAR, type Product } from "@/lib/catalog";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, getItemQuantity } = useCart();
  const qtyInCart = getItemQuantity(product.id);

  const specChips = [
    product.specs.processor,
    product.specs.ram,
    product.specs.storage,
  ]
    .filter(Boolean)
    .slice(0, 2);

  const whatsappUrl = `https://wa.me/27810519223?text=${encodeURIComponent(
    `Hi Achu & Sons, is "${product.name}" (${formatZAR(product.price)}) available?`
  )}`;

  return (
    <article className="group bg-white rounded-xl border border-slate-200 hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden">
      {/* Image Container */}
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square bg-white p-4 flex items-center justify-center border-b border-slate-100 overflow-hidden"
      >
        <img
          src={product.primaryImage}
          alt={product.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 pointer-events-none">
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
              product.condition === "New" || product.condition === "New Open Box"
                ? "bg-sky-50 text-sky-800 border-sky-200"
                : "bg-slate-100 text-slate-700 border-slate-200"
            }`}
          >
            {product.condition}
          </span>

          {!product.inStock ? (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-red-600 text-white">
              OUT OF STOCK
            </span>
          ) : product.onSale ? (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500 text-slate-950">
              SALE
            </span>
          ) : null}
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-700 mb-1">
          {product.categoryName} · {product.brand}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="text-sm font-semibold text-slate-900 hover:text-amber-600 line-clamp-2 min-h-[2.5rem] transition-colors"
        >
          {product.name}
        </Link>

        {/* Quick Spec Pills */}
        {specChips.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {specChips.map((chip) => (
              <span
                key={chip}
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium truncate max-w-full"
              >
                {chip}
              </span>
            ))}
          </div>
        )}

        {/* Price + Action */}
        <div className="mt-auto pt-3 space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-lg font-extrabold text-slate-900">
              {formatZAR(product.price)}
            </span>
            {product.onSale && product.regularPrice > product.price && (
              <span className="text-xs text-slate-400 line-through">
                {formatZAR(product.regularPrice)}
              </span>
            )}
          </div>

          {product.inStock ? (
            <button
              type="button"
              onClick={() => addItem(product, 1, true)}
              className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                qtyInCart > 0
                  ? "bg-slate-900 hover:bg-slate-800 text-white"
                  : "bg-amber-500 hover:bg-amber-600 text-slate-950"
              }`}
            >
              {qtyInCart > 0 ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>{qtyInCart} in Cart · Add More</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 border border-slate-200 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Check Restock on WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}