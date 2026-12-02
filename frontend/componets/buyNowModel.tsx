import React, { useState } from "react";

import { Product } from "./ProductCard";

interface BuyNowModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirmPurchase: (
    product: Product,
    quantity: number,
    buyerName: string,
  ) => void;
}

export default function BuyNowModal({
  product,
  onClose,
  onConfirmPurchase,
}: BuyNowModalProps) {
  const [submitted, setSubmitted] = useState(false);

  if (!product) return null;

  const totalPrice = product.price;

  const handleSubmit = (e: React.FormEvent) => {};

  const handleClose = () => {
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
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  Buy Now: {product.ProductName}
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
              <div className="flex items-center justify-between border-t pt-3 text-base font-semibold text-gray-900">
                <span>Total</span>
                <span>${totalPrice?.toFixed(2)}</span>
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
            <h2 className="text-xl font-bold text-green-700">
              Order Confirmed
            </h2>
            <p className="text-sm text-gray-600">
              Thanks, Your direct purchase of{" "}
              <span className="font-medium">{product.ProductName}</span> ($
              {totalPrice.toFixed(2)}) has been recorded.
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
