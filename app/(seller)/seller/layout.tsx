"use client";

import { ReactNode } from "react";
import Link from "next/link";
import SellerSidebar from "./components/SellerSidebar";
import SellerHeader from "./components/SellerHeader";
import useSellerAuth from "./hooks/useSellerAuth";

const mobileLinks = [
  ["Dashboard","/seller"],["Products","/seller/products"],["Add product","/seller/products/create"],
  ["Orders","/seller/orders"],["Inventory","/seller/inventory"],["Reports","/seller/reports"],
  ["Store","/seller/store"],["Reviews","/seller/reviews"],["Returns","/seller/returns"],
  ["Alerts","/seller/notifications"],["Wallet","/seller/wallet"]
];

export default function SellerLayout({ children }: { children: ReactNode }) {
  const { checkingAuth } = useSellerAuth();
  if (checkingAuth) return <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Checking seller access…</div>;
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-black">
      <SellerSidebar />
      <div className="min-w-0 flex-1">
        <SellerHeader />
        <nav aria-label="Seller navigation" className="flex gap-2 overflow-x-auto border-b border-gray-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900 lg:hidden">
          {mobileLinks.map(([label,href])=><Link key={href} href={href} className="shrink-0 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 dark:border-zinc-700 dark:text-gray-200">{label}</Link>)}
        </nav>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
