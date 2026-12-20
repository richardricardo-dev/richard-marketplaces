import { ReactNode } from "react";
import { ImageIcon } from "lucide-react";
import { ListingPreviewData } from "@/types/marketplace";
import { formatPrice, formatRelativeTime } from "@/lib/formatters";

interface ListingDetailViewProps {
  listing: ListingPreviewData;
  isPreview?: boolean;
  children?: ReactNode;
}

export const ListingDetailView = ({
  listing,
  isPreview = false,
  children,
}: ListingDetailViewProps) => {
  const hasPrice =
    listing.price !== "" &&
    listing.price !== null &&
    listing.price !== undefined &&
    !Number.isNaN(Number(listing.price));

  return (
    <div className="grid grid-cols-1 gap-6 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="aspect-square w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
          {listing.image_url ? (
            <img
              src={listing.image_url}
              alt={listing.title || "Listing image"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-400">
              <ImageIcon className="h-12 w-12" />
              {isPreview && (
                <span className="text-xs text-gray-400">
                  Photo preview will appear here
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between lg:col-span-5">
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {listing.title || (isPreview ? "Title" : "Untitled Listing")}
            </h1>
            <p className="mt-1 text-lg font-bold text-gray-900">
              {hasPrice ? formatPrice(listing.price) : "Price"}
            </p>
            <div className="mt-2 space-y-0.5 text-xs text-gray-500">
              <p>{formatRelativeTime(listing.created_at)}</p>
              <p>in {listing.location || "Palo Alto, CA"}</p>
            </div>
            {listing.category && (
              <p className="mt-2 text-xs text-gray-600">
                Category: {listing.category}
              </p>
            )}
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-900">Description</h2>
            <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
              {listing.description ||
                (isPreview
                  ? "Describe your item here..."
                  : "No description provided.")}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Seller Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              {listing.seller_email ||
                (isPreview ? "seller@example.com" : "Not provided")}
            </p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
