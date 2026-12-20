import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { Listing } from "@/types/marketplace";
import { formatPrice, formatRelativeTime } from "@/lib/formatters";

interface ListingCardProps {
  listing: Listing;
}

export const ListingCard = ({ listing }: ListingCardProps) => {
  return (
    <Link
      href={`/item/${listing.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
    >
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

      <div className="p-3">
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
      </div>
    </Link>
  );
};
