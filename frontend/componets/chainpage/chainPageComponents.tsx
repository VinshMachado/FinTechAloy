export type Draft = {
  rating: number;
  comment: string;
  busy: boolean;
  msg: string;
  err: string;
};

/* --- shadcn/ui primitives (Gemini light surface + blue/indigo theme) --- */

export function Card({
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

export function Badge({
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

export function Button({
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

export function Separator({ className = "" }: { className?: string }) {
  return <div className={`h-px w-full bg-slate-200/80 ${className}`} />;
}

export function Textarea({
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

export function Select({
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

import React from "react";
import Link from "next/link";
import Verify from "@/componets/Verifybutton";
import LinkChainButton from "@/componets/LinkChainButton";
import { ChainRecord } from "@/componets/chainpage/chainPageinterfaces";

export interface ChainsHeaderProps {
  chainCount: number;
  totalVolume: number;
}

export function ChainsHeader({ chainCount, totalVolume }: ChainsHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div>
        <Badge className="mb-2">Transaction History</Badge>
        <h1 className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 bg-clip-text text-2xl font-semibold tracking-tight text-transparent">
          Product Chains & Reviews
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Inspect product chain participants, balances, and verified reviews.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-slate-200/90 bg-[#F0F4F9] px-4 py-2 text-xs">
          <span className="text-slate-500">Chains: </span>
          <span className="font-mono font-semibold text-slate-900">
            {chainCount}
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
  );
}

export interface ChainParticipantItemProps {
  entry: {
    _id?: string;
    user: any;
    amount: number;
  };
  index: number;
  chainId: string;
  isOpen: boolean;
  draft: Draft;
  onToggleOpen: (key: string) => void;
  onPatchDraft: (key: string, patch: Partial<Draft>) => void;
  onSubmitReview: (e: React.FormEvent, key: string, userId: string) => void;
}

export function ChainParticipantItem({
  entry,
  index,
  chainId,
  isOpen,
  draft,
  onToggleOpen,
  onPatchDraft,
  onSubmitReview,
}: ChainParticipantItemProps) {
  const u = typeof entry.user === "object" && entry.user ? entry.user : null;
  const uid = u?._id ?? (typeof entry.user === "string" ? entry.user : "");
  const key = `${chainId}-${index}`;
  const revs = Array.isArray(u?.reviews) ? u.reviews : [];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 font-mono text-[10px] font-semibold text-white">
            {index + 1}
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

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
            ${entry.amount.toFixed(2)}
          </span>

          {uid && (
            <Link
              href={`/Review/${uid}`}
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-[#F0F4F9] hover:text-indigo-700"
            >
              View Reviews ({revs.length})
            </Link>
          )}

          {uid && (
            <Button
              type="button"
              variant={isOpen ? "outline" : "subtle"}
              onClick={() => onToggleOpen(key)}
            >
              {isOpen ? "Close" : "Add Review"}
            </Button>
          )}
        </div>
      </div>

      {u && (
        <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200/70 bg-white p-3 text-[11px] text-slate-600 sm:grid-cols-2">
          <div>
            <span className="font-medium text-slate-900">ID:</span>{" "}
            <span className="font-mono">{u._id}</span>
          </div>
          {u.email && (
            <div>
              <span className="font-medium text-slate-900">Email:</span>{" "}
              {u.email}
            </div>
          )}
          {u.phone && (
            <div>
              <span className="font-medium text-slate-900">Phone:</span>{" "}
              {u.phone}
            </div>
          )}
          {u.address && (
            <div>
              <span className="font-medium text-slate-900">Address:</span>{" "}
              {u.address}
            </div>
          )}
          {typeof u.balance === "number" && (
            <div>
              <span className="font-medium text-slate-900">Balance:</span>{" "}
              <span className="font-mono">${u.balance.toFixed(2)}</span>
            </div>
          )}
          {typeof u.successful === "number" && (
            <div>
              <span className="font-medium text-slate-900">Successful:</span>{" "}
              {u.successful}
            </div>
          )}
          <div>
            <span className="font-medium text-slate-900">Reviews:</span>{" "}
            {revs.length}
          </div>
          {u.createdAt && (
            <div>
              <span className="font-medium text-slate-900">Joined:</span>{" "}
              {new Date(u.createdAt).toLocaleDateString()}
            </div>
          )}
        </div>
      )}

      {isOpen && uid && (
        <form
          onSubmit={(e) => onSubmitReview(e, key, uid)}
          className="mt-3 space-y-2.5 rounded-xl border border-indigo-200/80 bg-white p-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-800">
              Write a Review
            </span>
            <Select
              value={draft.rating}
              onChange={(e) =>
                onPatchDraft(key, { rating: Number(e.target.value) })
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
            value={draft.comment}
            onChange={(e) => onPatchDraft(key, { comment: e.target.value })}
          />

          {draft.err && (
            <p className="text-[11px] font-medium text-red-600">{draft.err}</p>
          )}
          {draft.msg && (
            <p className="text-[11px] font-medium text-indigo-700">
              {draft.msg}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="default" disabled={draft.busy}>
              {draft.busy ? "Saving..." : "Post Review"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export interface ChainCardProps {
  item: ChainRecord;
  openKey: string | null;
  getDraft: (key: string) => Draft;
  onToggleOpen: (key: string) => void;
  onPatchDraft: (key: string, patch: Partial<Draft>) => void;
  onSubmitReview: (e: React.FormEvent, key: string, userId: string) => void;
}

export function ChainCardForUser({
  item,
  openKey,
  getDraft,
  onToggleOpen,
  onPatchDraft,
  onSubmitReview,
}: ChainCardProps) {
  return (
    <Card className="flex flex-col justify-between p-5">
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
            const key = `${item._id}-${idx}`;
            return (
              <ChainParticipantItem
                key={entry._id ?? idx}
                entry={entry}
                index={idx}
                chainId={item._id}
                isOpen={openKey === key}
                draft={getDraft(key)}
                onToggleOpen={onToggleOpen}
                onPatchDraft={onPatchDraft}
                onSubmitReview={onSubmitReview}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <Verify
          title="Enter Verification code"
          ChainId={item._id}
          onSubmitCode={() => {
            console.log("Chain code submitted:");
          }}
        />
      </div>
    </Card>
  );
}

export function ChainCardForOthers({
  item,
  openKey,
  getDraft,
  onToggleOpen,
  onPatchDraft,
  onSubmitReview,
}: ChainCardProps) {
  return (
    <Card className="flex flex-col justify-between p-5">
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
            const key = `${item._id}-${idx}`;
            return (
              <ChainParticipantItem
                key={entry._id ?? idx}
                entry={entry}
                index={idx}
                chainId={item._id}
                isOpen={openKey === key}
                draft={getDraft(key)}
                onToggleOpen={onToggleOpen}
                onPatchDraft={onPatchDraft}
                onSubmitReview={onSubmitReview}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <LinkChainButton chainId={item._id} />
      </div>
    </Card>
  );
}

export default { Select, Textarea, Separator, Button, Badge, Card };
