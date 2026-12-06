"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";

const API = process.env.NEXT_PUBLIC_API_URL;

export function useWishlist() {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, loading: authLoading } = useAuth();

  const refresh = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      setLoading(false);
      return;
    }
    if (!API) {
      setError("Store API is not configured.");
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const response = await fetch(API + "/api/wishlist", { credentials: "include", cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 ? "Sign in to view your wishlist." : "Could not load wishlist.");
      const data = await response.json();
      const items = data.wishlist || data.products || [];
      setWishlist(items.map((item: any) => String(item._id || item.id || item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load wishlist.");
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) void refresh();
  }, [authLoading, refresh]);

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      setError("Please sign in to save products to your wishlist.");
      return false;
    }
    if (!API) {
      setError("Store API is not configured.");
      return false;
    }
    const exists = wishlist.includes(productId);
    try {
      setError(null);
      const response = await fetch(
        API + (exists ? "/api/wishlist/" + productId : "/api/wishlist"),
        {
          method: exists ? "DELETE" : "POST",
          credentials: "include",
          headers: exists ? undefined : { "Content-Type": "application/json" },
          body: exists ? undefined : JSON.stringify({ productId }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Wishlist update failed.");
      setWishlist(current => exists ? current.filter(id => id !== productId) : [...current, productId]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wishlist update failed.");
      return false;
    }
  };

  return { wishlist, toggleWishlist, loading, error, refresh };
}
