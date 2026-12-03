import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export interface Product {
  _id: string;
  productId: string;
  sellerId: string;
  ProductName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  price: number;
  // Optional fields if added later or normalized on the frontend
}
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;
interface ProductCardProps {
  product: Product | null;
  setActiveProduct: (product: Product | null) => void;
}

function ProductCard({ product, setActiveProduct }: ProductCardProps) {
  const title =
    product?.ProductName ?? product?.ProductName ?? "Untitled Product";
  const numericPrice = product?.price;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-blue-700 ring-1 ring-inset ring-blue-600/15">
            ID #{product?.productId ?? product?._id?.slice(-6)}
          </span>
          <span>SellerID:{product?.sellerId}</span>
          <span
            className="h-2 w-2 rounded-full bg-emerald-500"
            title="Available"
          />
        </div>

        <h2 className="mt-4 text-lg font-bold tracking-tight text-slate-900 capitalize transition-colors group-hover:text-blue-600">
          {title}
        </h2>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">
          {product?.description || "No description provided."}
        </p>
      </div>
      <b className="text-black">${numericPrice}</b>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => setActiveProduct(product)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-[0.98]"
        >
          <span>Buy Now With Sek Pay</span>
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </button>
        <button
          type="button"
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-[0.98]"
        >
          <span>Buy Now </span>
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          ></span>
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
