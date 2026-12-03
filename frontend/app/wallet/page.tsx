"use client";

import React, { useCallback, useEffect, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export interface UserReview {
  _id?: string;
  reviewer?: { _id?: string; name?: string; role?: string } | string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface WalletUser {
  _id: string;
  name: string;
  role: "buyer" | "seller" | "distributor" | string;
  address?: string;
  phone?: string;
  balance: number;
  successful: number;
  reviews: UserReview[];
}

interface UserWalletProps {
  refreshKey?: number;
}

export default function UserWallet({ refreshKey = 0 }: UserWalletProps) {
  const [user, setUser] = useState<WalletUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUser = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      console.log("started");
      const res = await fetch(`${API_BASE}/api/Users`, {
        credentials: "include",
      });
      const json = await res.json();
      console.log(json);

      if (!res.ok) {
        throw new Error(json.error || json.message || "Failed to load wallet");
      }

      const payload = Array.isArray(json.data)
        ? json.data[0]
        : (json.data ?? json);
      setUser(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load wallet");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser, refreshKey]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 text-xs text-slate-500 shadow-xs">
        Loading wallet...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6 text-xs font-medium text-red-600">
        {error}
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const avgRating =
    user.reviews.length > 0
      ? (
          user.reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          user.reviews.length
        ).toFixed(1)
      : "—";

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 text-slate-900 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full border border-indigo-200/80 bg-[#F0F4F9] px-2.5 py-0.5 text-[11px] font-medium capitalize text-indigo-900">
            {user.role}
          </span>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
            {user.name}
          </h2>
          <p className="font-mono text-[11px] text-slate-400">{user._id}</p>
        </div>

        <button
          type="button"
          onClick={loadUser}
          className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-[#F0F4F9]"
        >
          Refresh
        </button>
      </div>

      <div className="rounded-2xl border border-indigo-200/80 bg-[#F8FAFC] p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Available Balance
        </p>
        <p className="mt-1 font-mono text-2xl font-semibold text-indigo-700">
          {Number(user.balance ?? 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
          <p className="text-[11px] font-medium text-slate-500">
            Successful Chains
          </p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900">
            {user.successful ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
          <p className="text-[11px] font-medium text-slate-500">
            Rating ({user.reviews.length})
          </p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900">
            {avgRating} / 5
          </p>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 text-xs">
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Phone</span>
          <span className="font-mono text-slate-800">{user.phone || "—"}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Address</span>
          <span className="text-right text-slate-800">
            {user.address || "—"}
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Recent Reviews
        </h3>
        {user.reviews.length === 0 ? (
          <p className="mt-2 text-xs text-slate-400">No reviews yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {user.reviews.map((rev, idx) => {
              const reviewerName =
                typeof rev.reviewer === "object" && rev.reviewer?.name
                  ? rev.reviewer.name
                  : "Verified User";

              return (
                <li
                  key={rev._id ?? idx}
                  className="rounded-xl border border-slate-200/70 bg-[#F8FAFC] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">
                      {reviewerName}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                      {rev.rating} ★
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="mt-1 text-slate-600">{rev.comment}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
