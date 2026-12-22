"use client";

import Link from "next/link";
import { BarChart3, Bell, CreditCard, Mail, Plus, User } from "lucide-react";

export const Navbar = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-base font-bold text-white">
            F
          </span>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            Marketplace
          </span>
        </Link>

        <nav className="flex items-center gap-2" aria-label="Top navigation">
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Analytics</span>
          </Link>

          <Link
            href="/connect"
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-100"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Connect Stripe</span>
          </Link>

          <Link
            href="/create"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create</span>
          </Link>

          <Link
            href="/create"
            title="Create listing"
            className="hidden rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:inline-flex"
          >
            <Mail className="h-4 w-4" />
          </Link>
          <button
            type="button"
            title="Notifications"
            className="hidden rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:inline-flex"
          >
            <Bell className="h-4 w-4" />
          </button>
          <Link
            href="/?view=yours"
            title="Your listings"
            className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <User className="h-4 w-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
};
