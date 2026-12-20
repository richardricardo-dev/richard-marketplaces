import Link from "next/link";
import { Car, Home, Layers, Tag } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";

const LISTING_TYPES = [
  {
    title: "Item for sale",
    description: "Create a single listing for one or more items to sell",
    href: "/create/item",
    icon: Tag,
  },
  {
    title: "Create multiple listings",
    description: "Quickly create multiple listings for items you want to sell",
    href: "/create/item?type=multiple",
    icon: Layers,
  },
  {
    title: "Vehicle for sale",
    description: "Sell a car, truck or other type of vehicle",
    href: "/create/item?category=Vehicles",
    icon: Car,
  },
  {
    title: "Home for sale or rent",
    description: "List a house or apartment for sale or rent",
    href: "/create/item?category=Property%20Rentals",
    icon: Home,
  },
];

const ChooseListingTypePage = () => {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      <Sidebar activeNav="create" />

      <section className="flex-1 py-4">
        <h1 className="mb-8 text-center text-2xl font-bold text-gray-900">
          Choose listing type
        </h1>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LISTING_TYPES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex flex-col items-center rounded-xl border border-gray-200 bg-white p-6 text-center transition-all hover:border-blue-300 hover:shadow-md"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="text-sm font-bold text-gray-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ChooseListingTypePage;
