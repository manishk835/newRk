"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserRound, Heart, ShoppingBag, Menu, X } from "lucide-react";
import { useAuth } from "@/app/providers/AuthProvider";
import { useCart } from "@/features/cart/CartContext";

const categories = [
  ["Men", "men"], ["Women", "women"], ["Kids", "kids"],
  ["Ethnic Wear", "ethnic-wear"], ["Western Wear", "western-wear"],
  ["Footwear", "footwear"], ["Accessories", "accessories"],
  ["Bags & Jewellery", "bags-jewellery"], ["Watches", "watches"]
];

export default function StorefrontHeader() {
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const { user } = useAuth();
  const { state } = useCart();
  const count = state.items.reduce((sum, item) => sum + item.quantity, 0);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) router.push("/search?q=" + encodeURIComponent(value));
  }

  return (
    <>
      <div className="bg-[#25231f] px-4 py-2 text-center text-[10px] font-medium tracking-[.18em] text-white sm:text-[11px]">
        A MORE CONSIDERED WAY TO DRESS <span className="mx-2 text-[#d8c5a2]">•</span> COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹1,499
      </div>
      <header className="sticky top-0 z-50 border-b border-[#e9e5df] bg-[#fbfaf8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-12">
          <button className="rounded-full p-2 lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
            <Menu size={21} />
          </button>
          <Link href="/" className="shrink-0" aria-label="RKFashion House home">
            <span className="block font-serif text-[25px] font-semibold tracking-[-.06em] text-[#24221e] sm:text-[29px]">RK<span className="text-[#9a7950]">.</span></span>
            <span className="-mt-1 block text-[8px] tracking-[.32em] text-[#777067]">FASHION HOUSE</span>
          </Link>
          <nav className="hidden items-center gap-5 xl:flex">
            {categories.map(([name, slug]) => (
              <Link key={slug} href={"/category/" + slug} className="whitespace-nowrap text-[11px] font-medium tracking-[.08em] text-[#514d46] transition hover:text-[#a17c4e]">{name}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <form onSubmit={submitSearch} className="hidden h-10 w-48 items-center gap-2 border-b border-[#cfc8bd] lg:flex xl:w-56">
              <Search size={16} className="text-[#777067]" />
              <input value={query} onChange={e => setQuery(e.target.value)} aria-label="Search fashion" placeholder="Search pieces..." className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#9b958c]" />
            </form>
            <Link href={user ? "/account" : "/login"} aria-label="My account" className="hidden text-[#393630] transition hover:text-[#9a7950] sm:block"><UserRound size={19} /></Link>
            <Link href="/account/favorites" aria-label="Wishlist" className="text-[#393630] transition hover:text-[#9a7950]"><Heart size={19} /></Link>
            <Link href="/cart" aria-label={"Shopping bag, " + count + " items"} className="relative text-[#393630] transition hover:text-[#9a7950]">
              <ShoppingBag size={19} />
              {count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9a7950] px-1 text-[9px] text-white">{count}</span>}
            </Link>
          </div>
        </div>
        <div className="border-t border-[#eeeae4] px-4 py-2 lg:hidden">
          <form onSubmit={submitSearch} className="mx-auto flex max-w-xl items-center gap-2 rounded-full bg-[#f0ede8] px-4 py-2.5">
            <Search size={16} className="text-[#777067]" />
            <input value={query} onChange={e => setQuery(e.target.value)} aria-label="Search fashion" placeholder="Search clothing, footwear and more" className="w-full bg-transparent text-xs outline-none" />
          </form>
        </div>
        {mobileOpen && <div className="fixed inset-0 z-[60] bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div className="h-full w-[min(88vw,380px)] bg-[#fbfaf8] p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="mb-8 flex items-center justify-between"><span className="font-serif text-xl">Explore RKFashion</span><button onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X /></button></div>
            <nav className="flex flex-col">
              {categories.map(([name, slug]) => <Link key={slug} onClick={() => setMobileOpen(false)} href={"/category/" + slug} className="border-b border-[#e9e5df] py-4 text-sm tracking-wide">{name}<span className="float-right text-[#9a7950]">↗</span></Link>)}
              <Link onClick={() => setMobileOpen(false)} href="/products" className="py-4 text-sm">Shop all products</Link>
              <Link onClick={() => setMobileOpen(false)} href={user ? "/account" : "/login"} className="py-4 text-sm">My account</Link>
            </nav>
          </div>
        </div>}
      </header>
    </>
  );
}
