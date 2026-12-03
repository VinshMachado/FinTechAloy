"use client";

import React from "react";

export interface Product {
  _id: string;
  productId: string;
  sellerId: string;
  ProductName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  price: number;
}

interface ProductCardProps {
  product: Product | null;
  setActiveProduct: (product: Product | null) => void;
  onDirectBuy?: (product: Product) => void;
}

export default function ProductCard({
  product,
  setActiveProduct,
  onDirectBuy,
}: ProductCardProps) {
  if (!product) return null;

  const title = product.ProductName?.trim() || "Untitled Product";
  const displayId = product.productId || product._id?.slice(-6) || "—";
  const shortSeller =
    product.sellerId && product.sellerId.length > 10
      ? `${product.sellerId.slice(0, 6)}…${product.sellerId.slice(-4)}`
      : product.sellerId || "Unknown";

  const formattedPrice = Number(product.price ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 text-slate-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      {/* Top metadata bar */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-[#F0F4F9] px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-900">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />#
            {displayId}
          </span>

          <span
            title={product.sellerId}
            className="rounded-full bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] text-slate-500 ring-1 ring-inset ring-slate-200/70"
          >
            Seller: {shortSeller}
          </span>
        </div>

        {/* Title & Description */}
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 capitalize transition-colors group-hover:text-indigo-700">
          {title}
        </h2>

        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-500">
          {product.description || "No description provided."}
        </p>
      </div>

      {/* Price & Actions */}
      <div className="mt-6">
        <div className="flex items-baseline justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-4 py-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Price
          </span>
          <span className="font-mono text-xl font-semibold text-slate-900">
            ${formattedPrice}
          </span>
        </div>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setActiveProduct(product)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.99]"
          >
            <span>Buy Now with Sek Pay</span>
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onDirectBuy?.(product)}
            className="flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-[#F0F4F9] active:scale-[0.99]"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
