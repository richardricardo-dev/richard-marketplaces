import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { Listing } from "@/types/marketplace";
import { formatPrice, formatRelativeTime } from "@/lib/formatters";
import { BuyNowButton } from "@/components/BuyNowButton";

interface ListingCardProps {
  listing: Listing;
  isSellerOnboarded?: boolean;
}

export const ListingCard = ({
  listing,
  isSellerOnboarded = false,
}: ListingCardProps) => {
  const isSold = listing.status === "sold";

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md">
      <Link href={`/item/${listing.id}`} className="block flex-1">
        <div className="aspect-square w-full overflow-hidden bg-gray-100">
          {listing.image_url ? (
            <img
              src={listing.image_url}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              <ImageIcon className="h-10 w-10" />
            </div>
          )}
        </div>

        <div className="p-3 pb-2">
          <p className="text-base font-bold text-gray-900">
            {formatPrice(listing.price)}
          </p>
          <h3 className="mt-0.5 line-clamp-1 text-sm font-medium text-gray-800">
            {listing.title}
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {formatRelativeTime(listing.created_at)}
          </p>
          <p className="text-xs text-gray-500">{listing.location}</p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
              {listing.category}
            </span>
            {isSold && (
              <span className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                Sold
              </span>
            )}
          </div>
        </div>
      </Link>

      {!isSold && isSellerOnboarded && (
        <div className="px-3 pb-3 pt-1">
          <BuyNowButton listingId={listing.id} size="sm" />
        </div>
      )}
    </div>
  );
};
