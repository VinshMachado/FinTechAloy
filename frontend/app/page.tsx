"use client";

import React, { useMemo, useState } from "react";
import BuyNowModal, { Product } from "../componets/buyNowModel";

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Mechanical Keyboard K2",
    category: "Peripherals",
    price: 79.99,
    stock: 14,
    rating: 4.8,
    description: "Compact wireless mechanical keyboard with tactile switches.",
  },
  {
    id: 2,
    name: "USB-C 7-in-1 Hub",
    category: "Accessories",
    price: 39.5,
    stock: 25,
    rating: 4.6,
    description:
      "Aluminum multiport adapter with HDMI 4K, PD charging, and SD slot.",
  },
  {
    id: 3,
    name: "Studio Monitor Headphones",
    category: "Audio",
    price: 129.0,
    stock: 8,
    rating: 4.9,
    description:
      "Closed-back wired headphones tuned for clean detail and comfort.",
  },
  {
    id: 4,
    name: "Ergonomic Desk Lamp",
    category: "Workspace",
    price: 45.0,
    stock: 19,
    rating: 4.5,
    description:
      "Adjustable brightness and color temperature LED lamp for late sessions.",
  },
  {
    id: 5,
    name: "1TB NVMe Portable SSD",
    category: "Storage",
    price: 89.99,
    stock: 11,
    rating: 4.7,
    description:
      "High-speed external solid-state drive for backups and project builds.",
  },
  {
    id: 6,
    name: "Precision Wireless Mouse",
    category: "Peripherals",
    price: 54.0,
    stock: 16,
    rating: 4.7,
    description:
      "Lightweight ergonomic mouse with high-DPI sensor and quiet clicks.",
  },
];

interface OrderRecord {
  id: string;
  productName: string;
  buyerName: string;
  quantity: number;
  total: number;
}

export default function ProductDashboardPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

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

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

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

    setOrders((prev) => [
      {
        id: `ORD-${Date.now().toString().slice(-5)}`,
        productName: product.name,
        buyerName,
        quantity,
        total: Number((product.price * quantity).toFixed(2)),
      },
      ...prev,
    ]);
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
            Direct Orders: <span className="font-bold">{orders.length}</span> ·
            Revenue:{" "}
            <span className="font-bold">${totalRevenue.toFixed(2)}</span>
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
            <article
              key={product.id}
              className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="font-semibold uppercase tracking-wide text-blue-600">
                    {product.category}
                  </span>
                  <span>★ {product.rating}</span>
                </div>

                <h2 className="mt-2 text-lg font-semibold text-gray-900">
                  {product.name}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {product.description}
                </p>
              </div>

              <div className="mt-5 border-t pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Out of stock"}
                  </span>
                </div>

                <button
                  disabled={product.stock === 0}
                  onClick={() => setActiveProduct(product)}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  {product.stock === 0 ? "Sold Out" : "Buy Now"}
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Recent Direct Purchases */}
        {orders.length > 0 && (
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="text-base font-semibold text-gray-900">
              Recent Buy Now Orders
            </h2>
            <ul className="mt-3 divide-y divide-gray-100 text-sm">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between py-2 text-gray-700"
                >
                  <span>
                    <span className="font-mono text-xs text-gray-500">
                      {order.id}
                    </span>{" "}
                    — {order.quantity} × <strong>{order.productName}</strong> (
                    {order.buyerName})
                  </span>
                  <span className="font-semibold text-gray-900">
                    ${order.total.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <BuyNowModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onConfirmPurchase={handleConfirmPurchase}
      />
    </main>
  );
}
