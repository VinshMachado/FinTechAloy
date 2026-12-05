"use client";

import { useParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export interface ReviewerInfo {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface UserReview {
  _id?: string;
  reviewer: ReviewerInfo | string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

interface UserReviewsSectionProps {
  initialReviews?: UserReview[];
  onReviewAdded?: (updatedReviews: UserReview[]) => void;
}

function getReviewerName(reviewer: ReviewerInfo | string): string {
  if (typeof reviewer === "string") return reviewer;
  return reviewer.name || reviewer.email || reviewer._id;
}

export default function UserReviewsSection({
  initialReviews = [],
  onReviewAdded,
}: UserReviewsSectionProps) {
  const praram = useParams();
  const [reviews, setReviews] = useState<UserReview[]>(initialReviews);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(initialReviews.length === 0);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const targetUserId = praram?.id;
  useEffect(() => {
    if (!targetUserId) return;
    const controller = new AbortController();

    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${API_BASE}/api/users/${targetUserId}/reviews`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          },
        );
        const data = await res.json();
        console.log(data);
        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch reviews");
        }
        if (Array.isArray(data.data)) {
          setReviews(data.data);
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setError(
            err instanceof Error ? err.message : "Could not load reviews",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [targetUserId]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId || submitting) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API_BASE}/api/users/${targetUserId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to add review");
      }

      const nextReviews: UserReview[] = Array.isArray(data.reviews)
        ? data.reviews
        : reviews;
      setReviews(nextReviews);
      setComment("");
      setRating(5);
      setSuccess("Review submitted!");
      onReviewAdded?.(nextReviews);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Suspense>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">
          Reviews ({reviews.length})
        </h3>

        <form
          onSubmit={handleAddReview}
          className="space-y-3 border-b border-slate-100 pb-4"
        >
          <div className="flex items-center gap-3">
            <label
              htmlFor="rating"
              className="text-xs font-semibold text-slate-700"
            >
              Rating:
            </label>
            <select
              id="rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-900"
            >
              {[5, 4, 3, 2, 1].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? "Star" : "Stars"}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={2}
            placeholder="Write a review comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          {success && (
            <p className="text-xs font-medium text-emerald-600">{success}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Add Review"}
          </button>
        </form>

        {loading ? (
          <p className="text-xs text-slate-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-xs text-slate-500">No reviews yet.</p>
        ) : (
          <div className="space-y-2.5">
            {reviews.map((rev, idx) => (
              <div
                key={rev._id ?? idx}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {getReviewerName(rev.reviewer)}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                    {rev.rating} / 5
                  </span>
                </div>
                {rev.comment && (
                  <p className="mt-1.5 text-slate-700">{rev.comment}</p>
                )}
                {rev.createdAt && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Suspense>
  );
}
