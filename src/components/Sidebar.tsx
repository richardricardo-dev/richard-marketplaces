"use client";

import Link from "next/link";
import { CreditCard, Tag, User } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

interface SidebarProps {
  selectedCategory?: string | null;
  onSelectCategory?: (category: string | null) => void;
  activeNav?: "browse" | "create" | "yours" | "connect";
}

export const Sidebar = ({
  selectedCategory = null,
  onSelectCategory,
  activeNav = "browse",
}: SidebarProps) => {
  const handleCategoryClick = (category: string) => {
    if (!onSelectCategory) return;
    onSelectCategory(selectedCategory === category ? null : category);
  };

  return (
    <aside className="w-full shrink-0 lg:w-64">
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-5">
          <h2 className="mb-2 px-2 text-sm font-bold text-gray-900">
            Create new listing
          </h2>
          <div className="space-y-0.5">
            <Link
              href="/create"
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                activeNav === "create"
                  ? "bg-blue-50 font-medium text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Tag className="h-4 w-4 shrink-0 text-gray-500" />
              <span>Choose listing type</span>
            </Link>
            <Link
              href="/?view=yours"
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                activeNav === "yours"
                  ? "bg-blue-50 font-medium text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Tag className="h-4 w-4 shrink-0 text-gray-500" />
              <span>Your listings</span>
            </Link>
            <Link
              href="/connect"
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                activeNav === "connect"
                  ? "bg-blue-50 font-medium text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <CreditCard className="h-4 w-4 shrink-0 text-gray-500" />
              <span>Connect with Stripe</span>
            </Link>
            <Link
              href="/create/item"
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100"
            >
              <User className="h-4 w-4 shrink-0 text-gray-500" />
              <span>Seller help</span>
            </Link>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between px-2">
            <h2 className="text-sm font-bold text-gray-900">Categories</h2>
            {selectedCategory && onSelectCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          <ul className="space-y-0.5">
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;

              if (onSelectCategory) {
                return (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => handleCategoryClick(category)}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-blue-50 font-medium text-blue-600"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {category}
                    </button>
                  </li>
                );
              }

              return (
                <li key={category}>
                  <Link
                    href={`/?category=${encodeURIComponent(category)}`}
                    className={`block rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      isSelected
                        ? "bg-blue-50 font-medium text-blue-600"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {category}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
};
