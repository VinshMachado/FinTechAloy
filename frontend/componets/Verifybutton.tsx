"use client";

import React, { useEffect, useState } from "react";

interface ChainCodeButtonProps {
  onSubmitCode?: (code: string) => void | Promise<void>;
  buttonLabel?: string;
  title?: string;
  placeholder?: string;
  ChainId: string;
}
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function Verify({
  ChainId,
  onSubmitCode,
  buttonLabel = "Verification Code",
  title = "enter Verification Code",
  placeholder = "e.g. CHN-849201",
}: ChainCodeButtonProps) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [ChainCode, setChainCode] = useState("");
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

  const openModal = () => {
    setError("");
    setSubmittedCode(null);
    setOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setOpen(false);
    setError("");
  };

  const handleSubmit = async () => {
    const trimmed = code.trim();

    if (!trimmed) {
      setError("Please enter a chain code.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      console.log(ChainId);
      const res = await fetch(`${API_BASE}/api/chains/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ChainId: ChainId, code: code }),
      });

      const data = await res.json();
      console.log(data);
      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to verify chain");
      }
      setSubmittedCode(trimmed);
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid chain code.");
    } finally {
      setSubmitting(false);
    }
  };

  const fetchCode = async () => {
    const url = `${API_BASE}/api/chains/getCode/${ChainId}`;
    console.log("Fetching chain code from:", url);

    const res = await fetch(url, {
      credentials: "include",
    });
    console.log("Response status:", res.status);
    const data = await res.json();
    console.log(data.data);
    setChainCode(data.data);
  };
  useEffect(() => {
    fetchCode();
  });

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
                  Chain Verification{" " + ChainCode}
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

            {submittedCode ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-indigo-200/80 bg-[#F8FAFC] p-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Entered Chain Code
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold text-indigo-700">
                    {submittedCode}
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedCode(null)}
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
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder={placeholder}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                  {error && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {error}
                    </p>
                  )}
                </div>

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
