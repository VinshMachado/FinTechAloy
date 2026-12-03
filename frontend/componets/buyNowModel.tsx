import React, { useEffect, useState } from "react";
import { Product } from "./ProductCard";

const AI_API_BASE = "http://localhost:8000";
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

type RiskLevel = "low" | "medium" | "high" | "unknown";

interface ScanResult {
  genuine: string;
  risk: RiskLevel;
  reason: string;
}

export interface ChainEntry {
  user: string;
  amount: number;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  low: "border-emerald-200 bg-emerald-50 text-emerald-900",
  medium: "border-amber-200 bg-amber-50 text-amber-900",
  high: "border-red-200 bg-red-50 text-red-900",
  unknown: "border-slate-200 bg-slate-50 text-slate-800",
};

function parseScan(text: string): ScanResult | null {
  const genuine = text.match(/1\s*:\s*(.+)/i)?.[1]?.trim();
  const riskRaw = text.match(/2\s*:\s*(.+)/i)?.[1]?.trim() ?? "";
  const reason = text.match(/3\s*:\s*([\s\S]+)/i)?.[1]?.trim();

  if (!genuine && !riskRaw && !reason) return null;

  const lower = riskRaw.toLowerCase();
  const risk: RiskLevel = lower.includes("high")
    ? "high"
    : lower.includes("medium")
      ? "medium"
      : lower.includes("low")
        ? "low"
        : "unknown";

  return { genuine: genuine || "Unverified", risk, reason: reason || "" };
}

async function createChainTransaction(payload: {
  amount: number;
  chain: ChainEntry[];
  productId: string[];
  productName: string;
}) {
  const res = await fetch(`${API_BASE}/api/chains/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  console.log(data);
  if (!res.ok) {
    throw new Error(data.error || data.message || "Failed to create chain");
  }
  alert("bought prod");
  return data;
}

interface BuyNowModalProps {
  product: Product | null;
  currentUserId?: string;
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
  currentUserId = "",
  onClose,
  onConfirmPurchase,
}: BuyNowModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [rawText, setRawText] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState("");

  useEffect(() => {
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError("");
    setScan(null);
    setRawText("");
    setScanError("");

    if (!product) return;

    const controller = new AbortController();
    const link = typeof window !== "undefined" ? window.location.href : "";

    (async () => {
      setScanning(true);
      try {
        const query = new URLSearchParams({ Link: link });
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
          setScanError(err instanceof Error ? err.message : "Scan failed");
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
  const recipientId = String(product.sellerId || currentUserId || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      await createChainTransaction({
        amount: totalPrice,
        chain: recipientId ? [{ user: recipientId, amount: totalPrice }] : [],
        productId: product._id ? [String(product._id)] : [],
        productName: product.ProductName,
      });

      onConfirmPurchase(product, 1, "", origin);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not complete purchase",
      );
    } finally {
      setSubmitting(false);
    }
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
              onClick={onClose}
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
                onClick={onClose}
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

              {!scanning && scanError && (
                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {scanError}
                </p>
              )}

              {!scanning && !scanError && scan && (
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

              {!scanning && !scanError && !scan && rawText && (
                <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                  {rawText}
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {submitError && (
                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {submitError}
                </p>
              )}

              <div className="flex items-center justify-between border-t pt-3 text-base font-bold text-slate-900">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                    scan?.risk === "high"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {submitting
                    ? "Processing..."
                    : scan?.risk === "high"
                      ? "Proceed Anyway"
                      : "Confirm Buy Now"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
