"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { ListingCard } from "@/components/ListingCard";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { Listing } from "@/types/marketplace";

const MarketplaceContent = () => {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");
  const viewMode = searchParams.get("view");

  const [listings, setListings] = useState<Listing[]>([]);
  const [onboardedEmails, setOnboardedEmails] = useState<Set<string>>(
    new Set()
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [searchInput, setSearchInput] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");
  const [sellerFilter, setSellerFilter] = useState<string>("");

  const configured = isSupabaseConfigured();

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchListings = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    let query = supabase
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });

    if (selectedCategory) {
      query = query.eq("category", selectedCategory);
    }

    if (appliedSearch.trim()) {
      const term = appliedSearch.trim();
      query = query.or(
        `title.ilike.%${term}%,description.ilike.%${term}%,location.ilike.%${term}%`
      );
    }

    if (viewMode === "yours" && sellerFilter.trim()) {
      query = query.ilike("seller_email", `%${sellerFilter.trim()}%`);
    }

    const [{ data, error: fetchError }, { data: sellersData }] =
      await Promise.all([
        query,
        supabase
          .from("sellers")
          .select("email, onboarding_completed, charges_enabled"),
      ]);

    if (fetchError) {
      setError(fetchError.message);
      setListings([]);
    } else {
      setListings((data as Listing[]) ?? []);
    }

    const onboarded = new Set<string>();
    (sellersData ?? []).forEach(
      (s: {
        email: string;
        onboarding_completed?: boolean;
        charges_enabled?: boolean;
      }) => {
        if (s.onboarding_completed || s.charges_enabled) {
          onboarded.add(s.email.trim().toLowerCase());
        }
      }
    );
    setOnboardedEmails(onboarded);

    setLoading(false);
  }, [selectedCategory, appliedSearch, viewMode, sellerFilter]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      <Sidebar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        activeNav={viewMode === "yours" ? "yours" : "browse"}
      />

      <section className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-gray-900">
            {viewMode === "yours"
              ? "Your listings"
              : selectedCategory
              ? selectedCategory
              : "Today's picks"}
          </h1>
          {(selectedCategory || appliedSearch) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setSearchInput("");
                setAppliedSearch("");
              }}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="mb-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search listings..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-lg bg-gray-950 px-5 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            Search
          </button>
        </form>

        {viewMode === "yours" && (
          <div className="mb-5 flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
            <label
              htmlFor="seller-filter"
              className="text-xs font-medium text-gray-700"
            >
              Filter by your email:
            </label>
            <input
              id="seller-filter"
              type="email"
              value={sellerFilter}
              onChange={(e) => setSellerFilter(e.target.value)}
              placeholder="you@example.com"
              className="h-9 flex-1 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        )}

        {!configured && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <p className="font-semibold">Supabase environment variables not set</p>
            <p className="mt-1 text-xs">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your{" "}
              <code>.env.local</code> file to load and create listings.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Failed to load listings: {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="aspect-square animate-pulse bg-gray-200" />
                <div className="space-y-2 p-3">
                  <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-gray-700">
              No listings found.
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Try a different category or create the first listing.
            </p>
            <Link
              href="/create"
              className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Create new listing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isSellerOnboarded={onboardedEmails.has(
                  listing.seller_email.trim().toLowerCase()
                )}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const HomePage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-gray-500">
          Loading marketplace...
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
};

export default HomePage;
