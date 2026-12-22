"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/formatters";
import { Order } from "@/types/marketplace";

const SuccessContent = () => {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const listingId = searchParams.get("listing_id");

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verify = async () => {
      if (!sessionId || !listingId) {
        setError("Missing checkout session information.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `/api/stripe/verify-session?session_id=${encodeURIComponent(
            sessionId
          )}&listing_id=${encodeURIComponent(listingId)}`
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Could not verify payment.");
        }

        setOrder(data.order as Order);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to verify payment."
        );
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [sessionId, listingId]);

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      {loading ? (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-gray-200" />
          <div className="mx-auto h-5 w-48 animate-pulse rounded bg-gray-200" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <p className="font-semibold">Payment Verification Error</p>
          <p className="mt-1 text-xs">{error}</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-gray-900 px-4 py-2 text-xs font-medium text-white"
          >
            Back to Marketplace
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
          <h1 className="mt-3 text-xl font-bold text-gray-900">
            Payment Successful!
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Your order has been confirmed and the listing is now marked as Sold.
          </p>

          {order && (
            <div className="mt-6 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Item</span>
                <span className="font-semibold text-gray-900">
                  {order.listing_title || "Marketplace Item"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Paid</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(order.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Platform Fee (10%)</span>
                <span className="text-gray-700">
                  {formatPrice(order.platform_fee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Seller</span>
                <span className="text-gray-700">{order.seller_email}</span>
              </div>
              {order.buyer_email && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Buyer</span>
                  <span className="text-gray-700">{order.buyer_email}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="rounded bg-green-100 px-2 py-0.5 font-semibold text-green-700">
                  {order.status}
                </span>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Back to Marketplace
            </Link>
            <Link
              href="/analytics"
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              View Analytics
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

const SuccessPage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-gray-500">
          Loading confirmation...
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
};

export default SuccessPage;
