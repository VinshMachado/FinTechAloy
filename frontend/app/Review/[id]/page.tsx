"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface ReviewerInfo {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

interface UserReview {
  _id?: string;
  id?: string;
  reviewer?: ReviewerInfo | string;
  rating: number;
  comment: string;
  createdAt?: string;
}

interface UserReviewsSectionProps {
  initialReviews?: UserReview[];
  onReviewAdded?: (review: UserReview) => void;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:5000";

function getReviewerLabel(reviewer?: ReviewerInfo | string): string {
  if (!reviewer) return "Verified User";
  if (typeof reviewer === "string") return reviewer;
  return reviewer.name || reviewer.email || "Verified User";
}

function getReviewerRole(reviewer?: ReviewerInfo | string): string | undefined {
  if (!reviewer || typeof reviewer === "string") return undefined;
  return reviewer.role;
}

function UserReviewsContent({
  initialReviews = [],
  onReviewAdded,
}: UserReviewsSectionProps) {
  const params = useParams<{ id?: string }>();
  const targetUserId = params?.id ? String(params.id) : "";

  const [reviews, setReviews] = useState<UserReview[]>(initialReviews);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(initialReviews.length === 0);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  useEffect(() => {
    if (!targetUserId) return;

    let active = true;
    async function loadUserReviews() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`${API_BASE}/api/users/${targetUserId}`, {
          credentials: "include",
        });
        if (!res.ok) return;

        const payload = await res.json();
        const fetchedReviews =
          payload?.reviews || payload?.data?.reviews || payload?.user?.reviews;

        if (active && Array.isArray(fetchedReviews)) {
          setReviews(fetchedReviews);
        }
      } catch {
        // Keep existing reviews if GET endpoint is not used
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUserReviews();
    return () => {
      active = false;
    };
  }, [targetUserId]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!targetUserId) {
      setError("Missing target user ID in URL.");
      return;
    }

    const numericRating = Number(rating);
    if (
      !Number.isFinite(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      setError("Rating must be between 1 and 5.");
      return;
    }

    try {
      setSubmitting(true);
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const res = await fetch(`${API_BASE}/api/users/${targetUserId}/reviews`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          rating: numericRating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to submit review.");
        return;
      }

      const updatedList: UserReview[] = Array.isArray(data?.reviews)
        ? data.reviews
        : Array.isArray(data?.data?.reviews)
          ? data.data.reviews
          : [
              {
                rating: numericRating,
                comment: comment.trim(),
                createdAt: new Date().toISOString(),
              },
              ...reviews,
            ];

      setReviews(updatedList);
      setComment("");
      setRating(5);
      setSuccess(data?.message || "Review added successfully.");

      if (onReviewAdded && updatedList[0]) {
        onReviewAdded(updatedList[0]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error while submitting.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-semibold">User Reviews</h1>
        <p className="mt-1 text-sm text-gray-500">
          Target ID: <span className="font-mono">{targetUserId || "..."}</span>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border p-4 shadow-sm"
      >
        <h2 className="text-lg font-medium">Leave a Review</h2>

        <div>
          <label htmlFor="rating" className="mb-1 block text-sm font-medium">
            Rating (1–5)
          </label>
          <select
            id="rating"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value={5}>5 - Excellent</option>
            <option value={4}>4 - Good</option>
            <option value={3}>3 - Average</option>
            <option value={2}>2 - Poor</option>
            <option value={1}>1 - High Risk / Bad</option>
          </select>
        </div>

        <div>
          <label htmlFor="comment" className="mb-1 block text-sm font-medium">
            Comment
          </label>
          <textarea
            id="comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share transaction or OSINT verification details..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !targetUserId}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-medium">Reviews ({reviews.length})</h2>

        {loading ? (
          <p className="text-sm text-gray-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-sm text-gray-500">
            No reviews yet.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev, index) => {
              const role = getReviewerRole(rev.reviewer);
              return (
                <article
                  key={rev._id || rev.id || `${index}`}
                  className="rounded-xl border p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium">
                      {getReviewerLabel(rev.reviewer)}
                      {role ? (
                        <span className="ml-2 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                          {role}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-sm font-semibold">
                      {rev.rating} / 5
                    </span>
                  </div>

                  {rev.comment ? (
                    <p className="mt-2 text-sm text-gray-700">{rev.comment}</p>
                  ) : null}

                  {rev.createdAt ? (
                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(rev.createdAt).toLocaleString()}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default function UserReviewsSection(props: UserReviewsSectionProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading reviews...</div>}>
      <UserReviewsContent {...props} />
    </Suspense>
  );
}
