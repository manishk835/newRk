"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { apiFetch } from "@/lib/api/client";
const API = process.env.NEXT_PUBLIC_API_URL;
let cachedIds: string[] | null = null;
let pendingLoad: Promise<string[]> | null = null;

async function loadWishlist(): Promise<string[]> {
  if (!API) throw new Error("Store API is not configured.");
  if (cachedIds) return cachedIds;
  if (!pendingLoad) pendingLoad = fetch(API + "/api/wishlist", { credentials: "include", cache: "no-store" })
    .then(async response => { const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || "Could not load wishlist."); const items = data.wishlist || data.products || []; const ids: string[] = items.map((item: any) => String(item._id || item.id || item)); cachedIds = ids; return ids; })
    .finally(() => { pendingLoad = null; });
  return pendingLoad;
}

export function useWishlist() {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, loading: authLoading } = useAuth();
  const refresh = useCallback(async () => {
    if (!user) { cachedIds = null; setWishlist([]); setLoading(false); return; }
    try { setError(null); setWishlist(await loadWishlist()); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load wishlist."); setWishlist([]); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => { if (!authLoading) void refresh(); }, [authLoading, refresh]);

  const toggleWishlist = async (productId: string) => {
    if (!user) { setError("Please sign in to save products to your wishlist."); return false; }
    if (!API) { setError("Store API is not configured."); return false; }
    const exists = wishlist.includes(productId);
    try {
      setError(null);
      await apiFetch(exists ? `/wishlist/${productId}` : "/wishlist", {
        method: exists ? "DELETE" : "POST",
        body: exists ? undefined : JSON.stringify({ productId }),
      });
      const next = exists ? wishlist.filter(id => id !== productId) : [...wishlist, productId];
      cachedIds = next; setWishlist(next); return true;
    } catch (err) { setError(err instanceof Error ? err.message : "Wishlist update failed."); return false; }
  };
  return { wishlist, toggleWishlist, loading, error, refresh };
}
