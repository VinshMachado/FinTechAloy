"use client";
import React, { useEffect, useMemo, useState } from "react";
import BuyNowModal from "@/componets/buyNowModel";
import ProductCard, { Product } from "@/componets/ProductCard";
import { useRouter } from "next/navigation";

export default function ProductDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  useEffect(() => {
    isLoggedIn();
    fetChProducts();
  }, []);
  const fetChProducts = async () => {
    try {
      const api =
        process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
      const response = await fetch(`${api}/api/products/getAll`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      const data = await response.json();
      setProducts(data.data);
      console.log(data.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const router = useRouter();
  const isLoggedIn = async () => {
    const API_BASE =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
    try {
      console.log("came in2", API_BASE);

      const res = await fetch(`${API_BASE}/api/auth/isSignIn`, {
        method: "GET",
        credentials: "include",
      });
      console.log(res);

      console.log("worked", res.status);

      const data = await res.json();
      console.log(data);

      if (!res.ok) {
        router.push("/login");
      }
    } catch (err) {
      console.error("FETCH ERROR:", err);
      router.push("/login");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Product Dashboard
            </h1>
            <p className="text-sm text-gray-600">
              Instant direct checkout with Buy Now — no shopping cart.
            </p>
          </div>
          <div className="text-sm font-medium text-gray-700">
            Direct Orders: <span className="font-bold">{"numbers"}</span> ·
            Revenue: <span className="font-bold">${"number"}</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 sm:max-w-xs focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Product Grid */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              setActiveProduct={setActiveProduct}
            />
          ))}
        </section>
      </div>
      <BuyNowModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onConfirmPurchase={() => {
          setActiveProduct(null);
        }}
      />
    </main>
  );
}
