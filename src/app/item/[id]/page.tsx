"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ListingDetailView } from "@/components/ListingDetailView";
import { BuyNowButton } from "@/components/BuyNowButton";
import { getSupabaseClient } from "@/lib/supabase";
import { Listing } from "@/types/marketplace";

const ListingDetailPage = () => {
  const params = useParams<{ id: string }>();
  const listingId = params?.id;

  const [listing, setListing] = useState<Listing | null>(null);
  const [sellerOnboarded, setSellerOnboarded] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [buyerEmail, setBuyerEmail] = useState<string>("");
  const [messageText, setMessageText] = useState<string>(
    "I'm interested in your item!"
  );
  const [sending, setSending] = useState<boolean>(false);
  const [messageSent, setMessageSent] = useState<boolean>(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  useEffect(() => {
    const fetchListing = async () => {
      const supabase = getSupabaseClient();
      if (!supabase || !listingId) {
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("listings")
        .select("*")
        .eq("id", listingId)
        .single();

      if (fetchError) {
        setError(fetchError.message);
      } else {
        const fetchedListing = data as Listing;
        setListing(fetchedListing);

        const { data: sellerData } = await supabase
          .from("sellers")
          .select("onboarding_completed, charges_enabled")
          .eq("email", fetchedListing.seller_email.trim().toLowerCase())
          .maybeSingle();

        setSellerOnboarded(
          Boolean(
            sellerData?.onboarding_completed || sellerData?.charges_enabled
          )
        );
      }

      setLoading(false);
    };

    fetchListing();
  }, [listingId]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    setSending(true);
    setMessageError(null);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          listingTitle: listing.title,
          buyerEmail: buyerEmail.trim(),
          sellerEmail: listing.seller_email,
          message: messageText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }

      setMessageSent(true);
    } catch (err) {
      setMessageError(
        err instanceof Error ? err.message : "Failed to send message."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="aspect-square w-full animate-pulse rounded-lg bg-gray-200" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <div className="h-6 w-2/3 animate-pulse rounded bg-gray-200" />
            <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
            <div className="space-y-1.5 pt-1">
              <div className="h-3 w-32 animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-28 animate-pulse rounded bg-gray-200" />
            </div>
            <div className="space-y-2 pt-3">
              <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
              <div className="h-3.5 w-full animate-pulse rounded bg-gray-200" />
              <div className="h-3.5 w-4/5 animate-pulse rounded bg-gray-200" />
            </div>
            <div className="space-y-2 pt-3">
              <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
              <div className="h-3.5 w-48 animate-pulse rounded bg-gray-200" />
            </div>
            <div className="space-y-3 border-t border-gray-200 pt-4">
              <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
              <div className="h-9 w-full animate-pulse rounded-lg bg-gray-200" />
              <div className="h-20 w-full animate-pulse rounded-lg bg-gray-200" />
              <div className="h-9 w-full animate-pulse rounded-lg bg-gray-200" />
            </div>
          </div>
        </div>
      ) : error || !listing ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || "Listing not found."}
        </div>
      ) : (
        <ListingDetailView
          listing={{
            title: listing.title,
            price: listing.price,
            category: listing.category,
            location: listing.location,
            seller_email: listing.seller_email,
            description: listing.description ?? "",
            image_url: listing.image_url,
            created_at: listing.created_at,
          }}
        >
          <div className="border-t border-gray-200 pt-4">
            {listing.status === "sold" ? (
              <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
                <span className="text-xs font-medium text-red-700">
                  This item has been sold.
                </span>
                <span className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                  Sold
                </span>
              </div>
            ) : sellerOnboarded ? (
              <div className="mb-4">
                <BuyNowButton listingId={listing.id} />
              </div>
            ) : (
              <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
                Seller has not connected Stripe yet. You can still message the
                seller below, or{" "}
                <Link
                  href={`/connect?email=${encodeURIComponent(
                    listing.seller_email
                  )}`}
                  className="font-medium text-violet-700 hover:underline"
                >
                  connect Stripe as this seller
                </Link>
                .
              </div>
            )}

            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              Message Seller
            </h2>

            {messageSent ? (
              <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs leading-relaxed text-green-800">
                Message sent successfully! The seller will receive an email
                notification.
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-3">
                <div>
                  <label
                    htmlFor="buyerEmail"
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    Your Email
                  </label>
                  <input
                    id="buyerEmail"
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    required
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {messageError && (
                  <p className="text-xs text-red-600">{messageError}</p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="h-9 w-full rounded-lg bg-blue-600 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </ListingDetailView>
      )}
    </div>
  );
};

export default ListingDetailPage;
