"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useWishlist } from "@/app/hooks/useWishlist";
import type { Product } from "./product.types";

export default function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist } = useWishlist();
  const image = product.thumbnail || product.images?.[0]?.url || "";
  const isSaved = wishlist.includes(product._id);
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : product.discountPercent || 0;

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#eeeae3]">
        <Link href={"/product/" + product.slug} aria-label={"View " + product.title}>
          {image ? <Image src={image} alt={product.title} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" unoptimized className="object-cover transition duration-700 group-hover:scale-[1.04]" /> : <div className="flex h-full items-center justify-center text-xs text-[#8c857a]">Image unavailable</div>}
        </Link>
        {discount > 0 && <span className="absolute left-2 top-2 bg-[#282621] px-2 py-1 text-[9px] tracking-wide text-white">{discount}% OFF</span>}
        <button type="button" onClick={() => void toggleWishlist(product._id)} aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#fbfaf8]/90 text-[#34312b] shadow-sm transition hover:bg-white">
          <Heart size={17} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="pt-3">
        {product.brand && <p className="mb-1 text-[9px] font-semibold uppercase tracking-[.16em] text-[#8e806d]">{product.brand}</p>}
        <Link href={"/product/" + product.slug} className="line-clamp-2 text-xs leading-5 text-[#35322c] transition hover:text-[#9a7950] sm:text-sm">{product.title}</Link>
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold text-[#24221e]">₹{product.price.toLocaleString("en-IN")}</span>
          {product.originalPrice && product.originalPrice > product.price && <span className="text-[11px] text-[#938c81] line-through">₹{product.originalPrice.toLocaleString("en-IN")}</span>}
        </div>
      </div>
    </article>
  );
}
