"use client";

import { useRouter } from "next/navigation";
import React from "react";

function Card({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-xs ${className}`}
      {...props}
    />
  );
}

function Button({
  className = "",
  variant = "outline",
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
      type="button"
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-medium transition disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export default function NavPage({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const handleActionOne = () => {
    // TODO: add function 1
    router.push("/Chain");
  };

  const handleActionTwo = () => {
    // TODO: add function 2
    router.push("/wallet");
  };

  const handleActionThree = () => {
    // TODO: add function 3
    router.push("/products");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <nav className="sticky top-0 z-10 border-b border-slate-200/90 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8">
          <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 bg-clip-text text-base font-semibold tracking-tight text-transparent">
            SeKPay
          </span>

          <div className="flex items-center gap-2.5">
            <Button variant="default" onClick={handleActionOne}>
              Chain
            </Button>
            <Button variant="default" onClick={handleActionTwo}>
              Wallet
            </Button>
            <Button variant="default" onClick={handleActionThree}>
              Product
            </Button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
