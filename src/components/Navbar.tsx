"use client";

import Link from "next/link";
import { Bell, Mail, User } from "lucide-react";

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
            href="/create"
            title="Create listing"
            className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <Mail className="h-5 w-5" />
          </Link>
          <button
            type="button"
            title="Notifications"
            className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <Bell className="h-5 w-5" />
          </button>
          <Link
            href="/?view=yours"
            title="Your listings"
            className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <User className="h-5 w-5" />
          </Link>
        </nav>
      </div>
    </header>
  );
};
