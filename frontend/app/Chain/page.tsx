"use client";

import React, { useEffect, useState } from "react";
import {
  ChainRecord,
  UserReview,
} from "@/componets/chainpage/chainPageinterfaces";
import {
  Card,
  ChainCardForOthers,
  ChainCardForUser,
  Draft,
} from "@/componets/chainpage/chainPageComponents";
import { ChainsHeader } from "@/componets/chainpage/chainPageComponents";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function ChainsPage() {
  const [chains, setChains] = useState<ChainRecord[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  const fetchrole = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/users/role/getRole`, {
        credentials: "include",
      });

      const res2 = await fetch(`${API_BASE}/api/chains/getCode`, {
        credentials: "include",
      });
      const data2 = await res2.json();
      console.log("thing 2", data2);
      const data = await res.json();
      setRole(data.data);
      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to load");
      }
    } catch (e: any) {
      console.log("error:", e.message);
    } finally {
    }
  };

  useEffect(() => {
    fetchrole();
    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/chains/getforuser`, {
          credentials: "include",
          method: "GET",
        });
        const data = await res.json();
        console.log(data);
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

  const toggleOpen = (k: string) =>
    setOpenKey((prev) => (prev === k ? null : k));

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
        <ChainsHeader chainCount={chains.length} totalVolume={totalVolume} />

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
            {chains.map((item) =>
              role === "buyer" ? (
                <ChainCardForUser
                  key={item._id}
                  item={item}
                  openKey={openKey}
                  getDraft={getDraft}
                  onToggleOpen={toggleOpen}
                  onPatchDraft={patchDraft}
                  onSubmitReview={submitReview}
                />
              ) : (
                <ChainCardForOthers
                  key={item._id}
                  item={item}
                  openKey={openKey}
                  getDraft={getDraft}
                  onToggleOpen={toggleOpen}
                  onPatchDraft={patchDraft}
                  onSubmitReview={submitReview}
                />
              ),
            )}
          </section>
        )}
      </div>
    </main>
  );
}
