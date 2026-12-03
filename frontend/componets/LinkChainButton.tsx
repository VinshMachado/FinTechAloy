"use client";

import React, { useState } from "react";
import LinkPopup, { type LinkChainPayload } from "./LinkChainPopup";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function LinkChainButton({ chainId }: { chainId: string }) {
  const [code, setcode] = useState("");
  const [amount, setamount] = useState(0);

  const handleLinkChain = async (payload: LinkChainPayload) => {
    const res = await fetch(`${API_BASE}/api/chains/link`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        chainId: chainId,
        code: code,
        amount: amount,
      }),
    });

    const data = await res.json();
    console.log(data, console.log(chainId));
    if (!res.ok) {
      throw new Error(data.error || data.message || "Failed to link chain");
    }
  };

  return (
    <div className="mt-10 w-full">
      <LinkPopup
        buttonLabel="Link Chain"
        title="Link to Existing Chain"
        setcode={setcode}
        setamount={setamount}
        onSubmitCode={handleLinkChain}
      />
    </div>
  );
}
