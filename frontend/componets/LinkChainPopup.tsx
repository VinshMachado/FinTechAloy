"use client";

import React, { useState } from "react";

export interface LinkChainPayload {
  code: string;
  amount: number;
}

interface ChainCodeButtonProps {
  onSubmitCode?: (payload: LinkChainPayload) => void | Promise<void>;
  buttonLabel?: string;
  title?: string;
  codePlaceholder?: string;
  amountPlaceholder?: string;
  setcode?: (a: string) => void;
  setamount?: (a: number) => void;
}

export default function LinkPopup({
  onSubmitCode,
  buttonLabel = "Enter Chain Code",
  title = "Enter Chain Code",
  codePlaceholder = "e.g. CHN-849201",
  amountPlaceholder = "e.g. 500",
  setcode,
  setamount,
}: ChainCodeButtonProps) {
  const [open, setOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<LinkChainPayload | null>(null);

  const openModal = () => {
    setError("");
    setSubmitted(null);
    setOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setOpen(false);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCode = codeInput.trim();
    const parsedAmount = Number(amountInput);

    if (!trimmedCode) {
      setError("Please enter a chain code.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setError("Please enter a valid amount (0 or greater).");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      setcode?.(trimmedCode);
      setamount?.(parsedAmount);
      await onSubmitCode?.({ code: trimmedCode, amount: parsedAmount });
      setSubmitted({ code: trimmedCode, amount: parsedAmount });
      setCodeInput("");
      setAmountInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid chain code.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700"
      >
        {buttonLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chain-code-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 text-slate-900 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center rounded-full border border-indigo-200/80 bg-[#F0F4F9] px-2.5 py-0.5 text-[11px] font-medium text-indigo-900">
                  Chain Verification
                </span>
                <h2
                  id="chain-code-modal-title"
                  className="mt-2 text-lg font-semibold tracking-tight text-slate-900"
                >
                  {title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close popup"
                className="rounded-full px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-[#F0F4F9] hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            {submitted ? (
              <div className="mt-5 space-y-4">
                <div className="space-y-2 rounded-xl border border-indigo-200/80 bg-[#F8FAFC] p-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Entered Chain Code
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-indigo-700">
                      {submitted.code}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Amount
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                      {submitted.amount.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-[#F0F4F9]"
                  >
                    Enter Another
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="chain-code-input"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Chain Code
                  </label>
                  <input
                    id="chain-code-input"
                    type="text"
                    autoFocus
                    value={codeInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCodeInput(val);
                      setcode?.(val);
                      if (error) setError("");
                    }}
                    placeholder={codePlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="chain-amount-input"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Amount
                  </label>
                  <input
                    id="chain-amount-input"
                    type="number"
                    step="any"
                    min="0"
                    value={amountInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAmountInput(val);
                      const num = Number(val);
                      if (val !== "" && Number.isFinite(num)) {
                        setamount?.(num);
                      }
                      if (error) setError("");
                    }}
                    placeholder={amountPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-red-600">{error}</p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submitting}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-[#F0F4F9] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Code"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
