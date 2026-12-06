"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
type FavoriteProduct = { _id: string; title: string; price: number; thumbnail?: string; images?: { url: string }[]; slug?: string; brand?: string };
const API = process.env.NEXT_PUBLIC_API_URL;
export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const load = async () => {
    try { if (!API) throw new Error("Store API is not configured."); const res = await fetch(API + "/api/wishlist", { credentials: "include", cache: "no-store" }); if (res.status === 401) { window.location.href = "/login?redirect=/account/favorites"; return; } const data = await res.json(); if (!res.ok) throw new Error(data.message || "Failed to load wishlist"); setFavorites(data.wishlist || data.products || []); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  const remove = async (productId: string) => {
    try { setRemovingId(productId); const res = await fetch(API + "/api/wishlist/" + productId, { method: "DELETE", credentials: "include" }); const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.message || "Remove failed"); setFavorites(current => current.filter(product => product._id !== productId)); }
    catch (err) { setError(err instanceof Error ? err.message : "Failed to remove item"); } finally { setRemovingId(null); }
  };
  if (loading) return <div className="py-24 text-center text-sm text-[#81796e]">Loading your wishlist…</div>;
  if (error) return <div className="py-20 text-center"><p role="alert" className="text-sm text-[#965a4e]">{error}</p><button onClick={() => { setLoading(true); setError(""); void load(); }} className="mt-4 text-xs underline">Try again</button></div>;
  return <div className="space-y-8"><div className="flex items-end justify-between"><div><p className="text-[9px] font-semibold tracking-[.22em] text-[#9a7950]">SAVED FOR LATER</p><h1 className="mt-2 font-serif text-3xl">My wishlist</h1></div><span className="text-xs text-[#81796e]">{favorites.length} items</span></div>
    {!favorites.length ? <div className="border border-dashed border-[#d9d2c7] px-6 py-16 text-center"><Heart size={28} className="mx-auto text-[#9a7950]" /><h2 className="mt-4 font-serif text-xl">Your wishlist is empty</h2><p className="mt-2 text-xs text-[#81796e]">Save pieces you love and find them here whenever you return.</p><Link href="/products" className="mt-6 inline-block bg-[#282621] px-7 py-3 text-[10px] font-semibold tracking-wider text-white">EXPLORE THE COLLECTION</Link></div> : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{favorites.map(product => <article key={product._id} className="group"><Link href={"/product/" + (product.slug || product._id)}><div className="relative aspect-[3/4] bg-[#eeeae3]">{(product.thumbnail || product.images?.[0]?.url) && <Image src={product.thumbnail || product.images?.[0]?.url || ""} alt={product.title} fill unoptimized className="object-cover" />}</div><p className="mt-3 text-xs font-semibold text-[#8e795c]">{product.brand}</p><h2 className="mt-1 line-clamp-2 text-sm">{product.title}</h2><p className="mt-2 text-sm font-semibold">₹{product.price?.toLocaleString("en-IN")}</p></Link><button type="button" disabled={removingId === product._id} onClick={() => void remove(product._id)} className="mt-3 flex items-center gap-2 text-[10px] tracking-wider text-[#8c554a] disabled:opacity-50"><Trash2 size={13} /> {removingId === product._id ? "REMOVING…" : "REMOVE"}</button></article>)}</div>}
  </div>;
}
