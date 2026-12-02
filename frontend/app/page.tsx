"use client";
import React, { useMemo, useState } from "react";
import BuyNowModal, { Product } from "../componets/buyNowModel";
import products from "./pros/product.js";
import ProductCard from "../componets/ProductCard.jsx"
const INITIAL_PRODUCTS: Product[] =products;


export default function ProductDashboardPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
 

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);



  const handleConfirmPurchase = (
    product: Product,
    quantity: number,
    buyerName: string,
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id
          ? { ...p, stock: Math.max(0, p.stock - quantity) }
          : p,
      ),
    );

   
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
            Revenue:{" "}
            <span className="font-bold">${"number"}</span>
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

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              setActiveProduct={setActiveProduct}
            />
          ))}

        </section>

      </div>

      <BuyNowModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onConfirmPurchase={handleConfirmPurchase}
      />
    </main>
  );
}
