import React, { useEffect, useState } from "react";
import { Product } from "./ProductCard";

const AI_API_BASE = "http://localhost:8000";

interface ScanResult {
  genuine: string;
  risk: "low" | "medium" | "high" | "unknown";
  reason: string;
}

function parseScan(text: string): ScanResult | null {
  const genuine = text.match(/1\s*:\s*(.+)/i)?.[1]?.trim();
  const riskRaw = text.match(/2\s*:\s*(.+)/i)?.[1]?.trim() ?? "";
  const reason = text.match(/3\s*:\s*([\s\S]+)/i)?.[1]?.trim();

  if (!genuine && !riskRaw && !reason) return null;

  const lower = riskRaw.toLowerCase();
  const risk = lower.includes("high")
    ? "high"
    : lower.includes("medium")
      ? "medium"
      : lower.includes("low")
        ? "low"
        : "unknown";

  return { genuine: genuine || "Unverified", risk, reason: reason || "" };
}

const RISK_STYLES = {
  low: "border-emerald-200 bg-emerald-50 text-emerald-900",
  medium: "border-amber-200 bg-amber-50 text-amber-900",
  high: "border-red-200 bg-red-50 text-red-900",
  unknown: "border-slate-200 bg-slate-50 text-slate-800",
};

interface BuyNowModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirmPurchase: (
    product: Product,
    quantity: number,
    buyerName: string,
    origin?: string,
  ) => void;
}

export default function BuyNowModal({
  product,
  onClose,
  onConfirmPurchase,
}: BuyNowModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [rawText, setRawText] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!product) {
      setSubmitted(false);
      setScan(null);
      setRawText("");
      setError("");
      return;
    }

    const controller = new AbortController();
    const link = typeof window !== "undefined" ? window.location.href : "";

    (async () => {
      setScanning(true);
      setError("");
      setScan(null);
      setRawText("");

      try {
        const query = new URLSearchParams({ Link: link }).toString();
        const res = await fetch(`${AI_API_BASE}/api/Chat?${query}`, {
          method: "POST",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Scan failed (${res.status})`);

        const body = await res.text();
        let text = body;
        try {
          const parsed = JSON.parse(body);
          if (typeof parsed === "string") text = parsed;
        } catch {}

        setRawText(text);
        setScan(parseScan(text));
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Scan failed");
        }
      } finally {
        if (!controller.signal.aborted) setScanning(false);
      }
    })();

    return () => controller.abort();
  }, [product]);

  if (!product) return null;

  const totalPrice = product.price ?? 0;
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmPurchase(product, 1, "", origin);
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        {submitted ? (
          <div className="space-y-4 text-center">
            <h2 className="text-xl font-bold text-emerald-700">
              Order Confirmed
            </h2>
            <p className="text-sm text-slate-600">
              Purchase of{" "}
              <span className="font-semibold">{product.ProductName}</span> ($
              {totalPrice.toFixed(2)}) recorded.
            </p>
            <button
              onClick={handleClose}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Buy Now: {product.ProductName}
              </h2>
              <button
                onClick={handleClose}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <p className="mt-1.5 text-sm text-slate-600">
              {product.description}
            </p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold uppercase tracking-wide">
                  AI Scan
                </span>
                <span className="max-w-[190px] truncate font-mono">
                  {origin}
                </span>
              </div>

              {scanning && (
                <p className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-medium text-blue-800">
                  Scanning website...
                </p>
              )}

              {!scanning && error && (
                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {error}
                </p>
              )}

              {!scanning && !error && scan && (
                <div
                  className={`rounded-xl border p-3.5 ${RISK_STYLES[scan.risk]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold capitalize">
                      {scan.genuine}
                    </span>
                    <span className="rounded-full bg-black/10 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      {scan.risk} risk
                    </span>
                  </div>
                  {scan.reason && (
                    <p className="mt-2 text-xs leading-relaxed opacity-90">
                      {scan.reason}
                    </p>
                  )}
                </div>
              )}

              {!scanning && !error && !scan && rawText && (
                <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                  {rawText}
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="flex items-center justify-between border-t pt-3 text-base font-bold text-slate-900">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ${
                    scan?.risk === "high"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {scan?.risk === "high" ? "Proceed Anyway" : "Confirm Buy Now"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
