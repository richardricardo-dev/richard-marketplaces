"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  DollarSign,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { formatPrice } from "@/lib/formatters";
import { Listing, Order } from "@/types/marketplace";

interface SellerStat {
  email: string;
  soldCount: number;
  totalListings: number;
  revenue: number;
}

interface CategoryStat {
  category: string;
  soldCount: number;
  totalListings: number;
  revenue: number;
}

const AnalyticsPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadAnalytics = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const [{ data: ordersData }, { data: listingsData }] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("listings").select("*"),
    ]);

    setOrders((ordersData as Order[]) ?? []);
    setListings((listingsData as Listing[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const totalVolume = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const totalFees = orders.reduce(
    (sum, o) => sum + Number(o.platform_fee || 0),
    0
  );
  const totalTransactions = orders.length;
  const avgTransaction =
    totalTransactions > 0 ? totalVolume / totalTransactions : 0;

  const sellerMap = new Map<string, SellerStat>();
  listings.forEach((l) => {
    const email = l.seller_email.trim().toLowerCase();
    const current = sellerMap.get(email) ?? {
      email,
      soldCount: 0,
      totalListings: 0,
      revenue: 0,
    };
    current.totalListings += 1;
    sellerMap.set(email, current);
  });

  orders.forEach((o) => {
    const email = o.seller_email.trim().toLowerCase();
    const current = sellerMap.get(email) ?? {
      email,
      soldCount: 0,
      totalListings: 0,
      revenue: 0,
    };
    current.soldCount += 1;
    current.revenue += Number(o.amount || 0);
    sellerMap.set(email, current);
  });

  const topSellers = Array.from(sellerMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const categoryMap = new Map<string, CategoryStat>();
  listings.forEach((l) => {
    const current = categoryMap.get(l.category) ?? {
      category: l.category,
      soldCount: 0,
      totalListings: 0,
      revenue: 0,
    };
    current.totalListings += 1;
    if (l.status === "sold") {
      current.soldCount += 1;
    }
    categoryMap.set(l.category, current);
  });

  orders.forEach((o) => {
    if (!o.category) return;
    const current = categoryMap.get(o.category) ?? {
      category: o.category,
      soldCount: 0,
      totalListings: 0,
      revenue: 0,
    };
    current.revenue += Number(o.amount || 0);
    categoryMap.set(o.category, current);
  });

  const categoryStats = Array.from(categoryMap.values()).sort(
    (a, b) => b.revenue - a.revenue || b.totalListings - a.totalListings
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Marketplace Analytics
          </h1>
          <p className="text-xs text-gray-500">
            Transaction data powered by Stripe Connect &amp; Supabase
          </p>
        </div>

        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gray-950 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                <span>Total Volume</span>
                <DollarSign className="h-4 w-4 text-gray-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {formatPrice(totalVolume)}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">All-time sales</p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                <span>Transactions</span>
                <TrendingUp className="h-4 w-4 text-gray-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {totalTransactions}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                Completed checkouts
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                <span>Platform Fees (10%)</span>
                <BarChart3 className="h-4 w-4 text-gray-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {formatPrice(totalFees)}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                Revenue generated
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                <span>Avg Transaction</span>
                <ShoppingBag className="h-4 w-4 text-gray-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {formatPrice(avgTransaction)}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">Per order</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-600" />
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    Top Sellers
                  </h2>
                  <p className="text-[11px] text-gray-500">
                    Performance metrics for sellers
                  </p>
                </div>
              </div>

              {topSellers.length === 0 ? (
                <p className="text-xs text-gray-500">No seller data yet.</p>
              ) : (
                <div className="space-y-3">
                  {topSellers.map((seller, index) => {
                    const conversion =
                      seller.totalListings > 0
                        ? Math.round(
                            (seller.soldCount / seller.totalListings) * 100
                          )
                        : 0;
                    return (
                      <div
                        key={seller.email}
                        className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                            {index + 1}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-gray-900">
                              {seller.email}
                            </p>
                            <p className="text-[11px] text-gray-500">
                              {seller.soldCount}/{seller.totalListings} sold
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-gray-900">
                            {formatPrice(seller.revenue)}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {conversion}% conversion
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-gray-600" />
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    Category Performance
                  </h2>
                  <p className="text-[11px] text-gray-500">
                    Sales performance by product category
                  </p>
                </div>
              </div>

              {categoryStats.length === 0 ? (
                <p className="text-xs text-gray-500">No category data yet.</p>
              ) : (
                <div className="space-y-4">
                  {categoryStats.map((cat) => {
                    const pct =
                      cat.totalListings > 0
                        ? Math.round((cat.soldCount / cat.totalListings) * 100)
                        : 0;
                    return (
                      <div key={cat.category}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-gray-900">
                            {cat.category}
                          </span>
                          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium text-gray-600">
                            {pct}%
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500">
                          <span>
                            {cat.soldCount}/{cat.totalListings} sold
                          </span>
                          <span>{formatPrice(cat.revenue)} revenue</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
