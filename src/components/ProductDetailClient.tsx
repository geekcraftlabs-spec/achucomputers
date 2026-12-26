/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { formatZAR, type Product } from "@/lib/catalog";
import { useCart } from "@/context/CartContext";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem, getItemQuantity } = useCart();
  const [selectedImage, setSelectedImage] = useState(product.primaryImage);
  const [quantity, setQuantity] = useState(1);

  const qtyInCart = getItemQuantity(product.id);
  const maxAllowed = product.stockQuantity ?? 99;

  const whatsappMessage = `Hi Achu & Sons Computer Complex, I want to enquire about "${product.name}" (SKU: ${product.sku}, Price: ${formatZAR(product.price)}). Is it available for pickup/delivery?`;
  const whatsappUrl = `https://wa.me/27810519223?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const specRows = [
    { label: "Brand", value: product.brand },
    { label: "Condition", value: product.condition },
    { label: "Model", value: product.specs.model },
    { label: "Processor", value: product.specs.processor },
    { label: "Memory (RAM)", value: product.specs.ram },
    { label: "Storage", value: product.specs.storage },
    { label: "Graphics", value: product.specs.graphics },
    { label: "Warranty", value: product.specs.warranty },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-xl border border-slate-200 bg-white p-6 flex items-center justify-center overflow-hidden">
            <img
              src={selectedImage}
              alt={product.name}
              className="max-h-full max-w-full object-contain"
            />
            {product.onSale && product.inStock && (
              <span className="absolute top-3 right-3 px-3 py-1 rounded-md bg-amber-500 text-slate-950 font-bold text-xs">
                ON SALE
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-20 h-20 rounded-lg border-2 p-1.5 bg-white shrink-0 flex items-center justify-center cursor-pointer transition-colors ${
                    selectedImage === imgUrl
                      ? "border-amber-500"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Actions */}
        <div className="lg:col-span-6 flex flex-col space-y-5">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/shop?category=${product.category}`}
              className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
            >
              {product.categoryName}
            </Link>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
              {product.condition}
            </span>
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                product.inStock
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {product.stockText}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>
            <p className="text-xs text-slate-500 mt-1.5">
              SKU: <span className="font-mono">{product.sku}</span> · Brand:{" "}
              <span className="font-semibold text-slate-700">{product.brand}</span>
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatZAR(product.price)}
            </span>
            {product.onSale && product.regularPrice > product.price && (
              <span className="text-base text-slate-400 line-through">
                {formatZAR(product.regularPrice)}
              </span>
            )}
          </div>

          {/* Branch Stock */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Branch Collection &amp; Delivery
            </div>
            <div className="flex flex-wrap gap-2">
              {product.branches.map((branch) => (
                <span
                  key={branch}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-800"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  <span>{branch}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 pt-1 flex-wrap">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-amber-600" />
                <span>The Courier Guy nationwide delivery</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Tested &amp; guaranteed</span>
              </span>
            </div>
          </div>

          {/* Quantity + Add to Cart + WhatsApp */}
          <div className="space-y-3 pt-1">
            {product.inStock && (
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between border border-slate-300 rounded-xl bg-white sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-slate-700 hover:bg-slate-100 rounded-l-xl cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-bold text-slate-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
                    className="p-3 text-slate-700 hover:bg-slate-100 rounded-r-xl cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addItem(product, quantity, true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-base transition-colors cursor-pointer shadow-xs"
                >
                  {qtyInCart > 0 ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Add More ({qtyInCart} in Cart)</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask About This Item on WhatsApp</span>
            </a>
          </div>

          {/* Hardware Specs Table */}
          {specRows.length > 0 && (
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Key Specifications
              </h2>
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm">
                  <tbody>
                    {specRows.map((row, idx) => (
                      <tr
                        key={row.label}
                        className={idx % 2 === 0 ? "bg-slate-50" : "bg-white"}
                      >
                        <th className="text-left font-semibold text-slate-600 px-4 py-2.5 w-40">
                          {row.label}
                        </th>
                        <td className="text-slate-900 px-4 py-2.5">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Full Description Lines */}
          {product.descriptionLines.length > 0 && (
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Product Details
              </h2>
              <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                {product.descriptionLines.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}