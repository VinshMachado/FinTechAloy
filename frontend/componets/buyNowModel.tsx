import React, { useState } from "react";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  description: string;
}

interface BuyNowModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirmPurchase: (product: Product, quantity: number, buyerName: string) => void;
}

export default function BuyNowModal({
  product,
  onClose,
  onConfirmPurchase,
}: BuyNowModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!product) return null;

  const totalPrice = product.price * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmPurchase(product, quantity, buyerName || "Guest Buyer");
    setSubmitted(true);
  };

  const handleClose = () => {
    setQuantity(1);
    setBuyerName("");
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        {!submitted ? (
          <>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-blue-600">
                  {product.category}
                </span>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  Buy Now: {product.name}
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-600">{product.description}</p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter full name"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Quantity (Max {product.stock})
                </label>
                <input
                  type="number"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.min(product.stock, Math.max(1, Number(e.target.value) || 1))
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between border-t pt-3 text-base font-semibold text-gray-900">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Confirm Buy Now
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="space-y-4 text-center">
            <h2 className="text-xl font-bold text-green-700">Order Confirmed</h2>
            <p className="text-sm text-gray-600">
              Thanks, <span className="font-medium">{buyerName || "Guest Buyer"}</span>!
              Your direct purchase of{" "}
              <span className="font-medium">
                {quantity} × {product.name}
              </span>{" "}
              (${totalPrice.toFixed(2)}) has been recorded.
            </p>
            <button
              onClick={handleClose}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}