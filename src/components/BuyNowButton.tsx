"use client";

import { MouseEvent, useState } from "react";

interface BuyNowButtonProps {
  listingId: string;
  size?: "sm" | "md";
}

export const BuyNowButton = ({ listingId, size = "md" }: BuyNowButtonProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleBuyNow = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });

      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error(data.error || "Failed to start checkout.");
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleBuyNow}
        disabled={loading}
        className={`w-full rounded-lg bg-violet-600 font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 ${
          size === "sm" ? "h-8 text-xs" : "h-10 text-sm"
        }`}
      >
        {loading ? "Redirecting..." : "Buy Now"}
      </button>
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
};
