"use client";

import Verify from "@/componets/Verifybutton";
import ChainCodeButton from "@/componets/Verifybutton";
import LinkChainButton from "@/componets/LinkChainButton";
import React, { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface UserReview {
  _id?: string;
  reviewer?:
    | { _id: string; name?: string; email?: string; role?: string }
    | string;
  rating: number;
  comment?: string;
}

export interface PopulatedUser {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  address?: string;
  phone?: string;
  balance?: number;
  successful?: number;
  reviews?: UserReview[];
  createdAt?: string;
}

export interface ChainNode {
  _id?: string;
  user: PopulatedUser | string;
  amount: number;
}

export interface ChainRecord {
  _id: string;
  productName: string;
  amount: number;
  chain: ChainNode[];
  createdAt: string;
}

type Draft = {
  rating: number;
  comment: string;
  busy: boolean;
  msg: string;
  err: string;
};

/* --- shadcn/ui primitives (Gemini light surface + blue/indigo theme) --- */

function Card({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-xs transition-colors ${className}`}
      {...props}
    />
  );
}

function Badge({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-indigo-200/80 bg-[#F0F4F9] px-2.5 py-0.5 text-[11px] font-medium text-indigo-900 ${className}`}
      {...props}
    />
  );
}

function Button({
  className = "",
  variant = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "subtle";
}) {
  const variants = {
    default: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs",
    outline:
      "border border-slate-200 bg-white text-slate-700 hover:bg-[#F0F4F9] hover:text-slate-900",
    subtle: "bg-[#F0F4F9] text-indigo-950 hover:bg-indigo-100/80",
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-medium transition disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

function Separator({ className = "" }: { className?: string }) {
  return <div className={`h-px w-full bg-slate-200/80 ${className}`} />;
}

function Textarea({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 ${className}`}
      {...props}
    />
  );
}

function Select({
  className = "",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 ${className}`}
      {...props}
    />
  );
}

/* --- Page --- */

export default function ChainsPage() {
  const [chains, setChains] = useState<ChainRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/chains/getforuser`, {
          credentials: "include",
          signal: ac.signal,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || data.message || "Failed to load");
        }
        setChains(Array.isArray(data.data) ? data.data : []);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError(e instanceof Error ? e.message : "Error loading chains");
        }
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  const getDraft = (k: string): Draft =>
    drafts[k] ?? { rating: 5, comment: "", busy: false, msg: "", err: "" };

  const patchDraft = (k: string, p: Partial<Draft>) =>
    setDrafts((prev) => ({ ...prev, [k]: { ...getDraft(k), ...p } }));

  async function submitReview(e: React.FormEvent, k: string, userId: string) {
    e.preventDefault();
    const d = getDraft(k);
    if (d.busy) return;
    patchDraft(k, { busy: true, err: "", msg: "" });

    try {
      const res = await fetch(`${API_BASE}/api/users/${userId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating: d.rating, comment: d.comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Review failed");
      }

      const nextReviews: UserReview[] = Array.isArray(data.reviews)
        ? data.reviews
        : [];
      setChains((prev) =>
        prev.map((c) => ({
          ...c,
          chain: c.chain.map((n) =>
            typeof n.user === "object" && n.user?._id === userId
              ? { ...n, user: { ...n.user, reviews: nextReviews } }
              : n,
          ),
        })),
      );
      patchDraft(k, {
        busy: false,
        comment: "",
        rating: 5,
        msg: "Review saved.",
      });
    } catch (err) {
      patchDraft(k, {
        busy: false,
        err: err instanceof Error ? err.message : "Failed",
      });
    }
  }

  const totalVolume = chains.reduce((sum, c) => sum + (c.amount || 0), 0);

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div>
            <Badge className="mb-2">Transaction History</Badge>
            <h1 className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 bg-clip-text text-2xl font-semibold tracking-tight text-transparent">
              Product Chains & Reviews
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Inspect product chain participants, balances, and verified
              reviews.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-200/90 bg-[#F0F4F9] px-4 py-2 text-xs">
              <span className="text-slate-500">Chains: </span>
              <span className="font-mono font-semibold text-slate-900">
                {chains.length}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-[#F0F4F9] px-4 py-2 text-xs">
              <span className="text-slate-500">Volume: </span>
              <span className="font-mono font-semibold text-indigo-700">
                ${totalVolume.toFixed(2)}
              </span>
            </div>
          </div>
        </header>

        {loading && (
          <Card className="p-6 text-sm text-slate-500">
            Loading product chains...
          </Card>
        )}

        {!loading && error && (
          <Card className="border-red-200 bg-red-50/70 p-6 text-sm font-medium text-red-700">
            {error}
          </Card>
        )}

        {!loading && !error && chains.length === 0 && (
          <Card className="p-6 text-sm text-slate-500">
            No chain transactions found for your account.
          </Card>
        )}

        {!loading && !error && chains.length > 0 && (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {chains.map((item) => (
              <Card
                key={item._id}
                className="flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge>#{item._id.slice(-8)}</Badge>
                        <span className="text-[11px] text-slate-400">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h2 className="mt-2 text-lg font-semibold capitalize text-slate-900">
                        {item.productName}
                      </h2>
                    </div>

                    <div className="rounded-xl border border-indigo-200/80 bg-[#F0F4F9] px-3.5 py-1.5 text-right">
                      <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        Total
                      </div>
                      <div className="font-mono text-sm font-semibold text-indigo-700">
                        ${item.amount.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3">
                    {item.chain.map((entry, idx) => {
                      const u =
                        typeof entry.user === "object" && entry.user
                          ? entry.user
                          : null;
                      const uid =
                        u?._id ??
                        (typeof entry.user === "string" ? entry.user : "");
                      const key = `${item._id}-${idx}`;
                      const isOpen = openKey === key;
                      const d = getDraft(key);
                      const revs = Array.isArray(u?.reviews) ? u.reviews : [];

                      return (
                        <div
                          key={entry._id ?? idx}
                          className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 font-mono text-[10px] font-semibold text-white">
                                {idx + 1}
                              </span>
                              <span className="font-semibold text-slate-900">
                                {u?.name || u?.email || uid || "Unknown"}
                              </span>
                              {u?.role && (
                                <Badge className="bg-white capitalize text-slate-700">
                                  {u.role}
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
                                ${entry.amount.toFixed(2)}
                              </span>
                              {uid && (
                                <Button
                                  type="button"
                                  variant={isOpen ? "outline" : "subtle"}
                                  onClick={() =>
                                    setOpenKey(isOpen ? null : key)
                                  }
                                >
                                  {isOpen ? "Close" : "Add Review"}
                                </Button>
                              )}
                            </div>
                          </div>

                          {u && (
                            <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200/70 bg-white p-3 text-[11px] text-slate-600 sm:grid-cols-2">
                              <div>
                                <span className="font-medium text-slate-900">
                                  ID:
                                </span>{" "}
                                <span className="font-mono">{u._id}</span>
                              </div>
                              {u.email && (
                                <div>
                                  <span className="font-medium text-slate-900">
                                    Email:
                                  </span>{" "}
                                  {u.email}
                                </div>
                              )}
                              {u.phone && (
                                <div>
                                  <span className="font-medium text-slate-900">
                                    Phone:
                                  </span>{" "}
                                  {u.phone}
                                </div>
                              )}
                              {u.address && (
                                <div>
                                  <span className="font-medium text-slate-900">
                                    Address:
                                  </span>{" "}
                                  {u.address}
                                </div>
                              )}
                              {typeof u.balance === "number" && (
                                <div>
                                  <span className="font-medium text-slate-900">
                                    Balance:
                                  </span>{" "}
                                  <span className="font-mono">
                                    ${u.balance.toFixed(2)}
                                  </span>
                                </div>
                              )}
                              {typeof u.successful === "number" && (
                                <div>
                                  <span className="font-medium text-slate-900">
                                    Successful:
                                  </span>{" "}
                                  {u.successful}
                                </div>
                              )}
                              <div>
                                <span className="font-medium text-slate-900">
                                  Reviews:
                                </span>{" "}
                                {revs.length}
                              </div>
                              {u.createdAt && (
                                <div>
                                  <span className="font-medium text-slate-900">
                                    Joined:
                                  </span>{" "}
                                  {new Date(u.createdAt).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          )}

                          {isOpen && uid && (
                            <form
                              onSubmit={(e) => submitReview(e, key, uid)}
                              className="mt-3 space-y-2.5 rounded-xl border border-indigo-200/80 bg-white p-3.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-slate-800">
                                  Write a Review
                                </span>
                                <Select
                                  value={d.rating}
                                  onChange={(e) =>
                                    patchDraft(key, {
                                      rating: Number(e.target.value),
                                    })
                                  }
                                >
                                  {[5, 4, 3, 2, 1].map((r) => (
                                    <option key={r} value={r}>
                                      {r} / 5
                                    </option>
                                  ))}
                                </Select>
                              </div>

                              <Textarea
                                rows={2}
                                placeholder="Share feedback about this user..."
                                value={d.comment}
                                onChange={(e) =>
                                  patchDraft(key, { comment: e.target.value })
                                }
                              />

                              {d.err && (
                                <p className="text-[11px] font-medium text-red-600">
                                  {d.err}
                                </p>
                              )}
                              {d.msg && (
                                <p className="text-[11px] font-medium text-indigo-700">
                                  {d.msg}
                                </p>
                              )}

                              <div className="flex justify-end">
                                <Button
                                  type="submit"
                                  variant="default"
                                  disabled={d.busy}
                                >
                                  {d.busy ? "Saving..." : "Post Review"}
                                </Button>
                              </div>

                              {revs.length > 0 && (
                                <div className="space-y-1.5 border-t border-slate-200/80 pt-2.5">
                                  {revs.map((rev, rIdx) => (
                                    <div
                                      key={rev._id ?? rIdx}
                                      className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-2 text-[11px]"
                                    >
                                      <div className="flex items-center justify-between font-medium text-slate-900">
                                        <span>
                                          {typeof rev.reviewer === "object" &&
                                          rev.reviewer
                                            ? rev.reviewer.name ||
                                              rev.reviewer.email ||
                                              "User"
                                            : rev.reviewer || "User"}
                                        </span>
                                        <Badge className="bg-white">
                                          {rev.rating} / 5
                                        </Badge>
                                      </div>
                                      {rev.comment && (
                                        <p className="mt-1 text-slate-600">
                                          {rev.comment}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <Verify
                  title="hello"
                  ChainId={item._id}
                  onSubmitCode={() => {
                    console.log("Chain code submitted:");
                  }}
                />
                <LinkChainButton chainId={item._id} />
              </Card>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
