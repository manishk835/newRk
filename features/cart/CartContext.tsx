"use client";
import { createContext, useCallback, useContext, useEffect, useReducer, useState } from "react";
import { cartReducer, initialCartState } from "./cart.reducer";
import type { CartAction, CartItem, CartState, CartVariant } from "./cart.types";
import type { Product } from "@/components/ui/product/product.types";
import { useAuth } from "@/app/providers/AuthProvider";
type CartContextType = { state: CartState; dispatch: React.Dispatch<CartAction>; addItem: (product: Product, variant: CartVariant, quantity: number) => Promise<boolean>; loading: boolean; error: string | null };
const CartContext = createContext<CartContextType | undefined>(undefined);
const API = process.env.NEXT_PUBLIC_API_URL;
function normalizeCart(data: any): CartState {
  const rawItems = data?.cart?.items || data?.items || [];
  const items: CartItem[] = rawItems.flatMap((row: any) => {
    const rawProduct = row.productId || row.product;
    if (!rawProduct || typeof rawProduct !== "object") return [];
    const attrs = row.variant?.attributes || {};
    const product = { ...rawProduct, _id: rawProduct._id || rawProduct.id, title: rawProduct.title || row.title || "Fashion item", thumbnail: rawProduct.thumbnail || row.thumbnail || "", price: rawProduct.price || row.price || 0 };
    const variant = { size: attrs.size || row.variant?.size || "", color: attrs.color || row.variant?.color || "", sku: row.variant?.sku || "DEFAULT", stock: row.variant?.stock ?? product.totalStock ?? 0, priceOverride: row.variant?.priceOverride || row.price || undefined };
    return [{ product, variant, quantity: row.quantity || 1 }];
  });
  return { items };
}
async function request(path: string, method = "GET", body?: unknown) {
  if (!API) throw new Error("Store API is not configured. Set NEXT_PUBLIC_API_URL.");
  const response = await fetch(API + "/api" + path, { method, credentials: "include", cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Cart request failed");
  return data;
}
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, baseDispatch] = useReducer(cartReducer, initialCartState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, loading: authLoading } = useAuth();
  const refreshCart = useCallback(async () => {
    if (!user) { baseDispatch({ type: "SET_CART", payload: { items: [] } }); setLoading(false); return; }
    try { setError(null); const data = await request("/cart"); baseDispatch({ type: "SET_CART", payload: normalizeCart(data) }); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load cart"); baseDispatch({ type: "SET_CART", payload: { items: [] } }); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => { if (!authLoading) void refreshCart(); }, [authLoading, refreshCart]);
  const addItem = useCallback(async (product: Product, variant: CartVariant, quantity: number) => {
    if (!user) { setError("Please sign in to save items to your shopping bag."); return false; }
    try {
      setError(null);
      await request("/cart/add", "POST", { productId: product._id, quantity, variant: { sku: variant.sku, name: [variant.size, variant.color].filter(Boolean).join(" / "), stock: variant.stock, priceOverride: variant.priceOverride, attributes: { size: variant.size, color: variant.color } } });
      await refreshCart(); return true;
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to add item"); return false; }
  }, [user, refreshCart]);
  const dispatch = useCallback<React.Dispatch<CartAction>>(action => {
    void (async () => {
      if (!user) { setError("Please sign in to manage your shopping bag."); return; }
      try {
        setError(null);
        if (action.type === "ADD_TO_CART") { await addItem(action.payload.product, action.payload.variant, action.payload.quantity); return; }
        if (action.type === "INCREASE_QTY" || action.type === "DECREASE_QTY" || action.type === "REMOVE_FROM_CART") {
          const item = state.items.find(row => row.product._id === action.payload.productId && row.variant.size === action.payload.size && row.variant.color === action.payload.color);
          if (!item) return;
          if (action.type === "REMOVE_FROM_CART" || (action.type === "DECREASE_QTY" && item.quantity <= 1)) await request("/cart/remove", "DELETE", { productId: item.product._id, sku: item.variant.sku });
          else { const quantity = action.type === "INCREASE_QTY" ? item.quantity + 1 : item.quantity - 1; await request("/cart/update", "PUT", { productId: item.product._id, sku: item.variant.sku, quantity }); }
        } else if (action.type === "CLEAR_CART") await request("/cart/clear", "DELETE");
        else if (action.type === "SET_CART") {
          const keep = new Set(action.payload.items.map(item => item.product._id + ":" + item.variant.sku));
          const removed = state.items.filter(item => !keep.has(item.product._id + ":" + item.variant.sku));
          await Promise.all(removed.map(item => request("/cart/remove", "DELETE", { productId: item.product._id, sku: item.variant.sku })));
        }
        await refreshCart();
      } catch (err) { setError(err instanceof Error ? err.message : "Unable to update cart"); }
    })();
  }, [user, state.items, refreshCart, addItem]);
  return <CartContext.Provider value={{ state, dispatch, addItem, loading, error }}>{children}</CartContext.Provider>;
}
export function useCart() { const context = useContext(CartContext); if (!context) throw new Error("useCart must be used inside CartProvider"); return context; }
