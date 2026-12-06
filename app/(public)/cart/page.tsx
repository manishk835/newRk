"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/features/cart/CartContext";
export default function CartPage() {
  const { state, dispatch, loading, error } = useCart();
  const router = useRouter();
  const itemKey = (item: any) => item.product._id + "-" + item.variant.sku;
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => { setSelected(state.items.map(itemKey)); }, [state.items]);
  const chosen = useMemo(() => state.items.filter(item => selected.includes(itemKey(item))), [state.items, selected]);
  const subtotal = chosen.reduce((sum, item) => sum + (item.variant.priceOverride || item.product.price) * item.quantity, 0);
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  function checkout() { if (!chosen.length) return; sessionStorage.setItem("selectedCart", JSON.stringify(chosen)); router.push("/checkout"); }
  if (loading) return <main className="mx-auto min-h-[65vh] max-w-6xl px-4 py-24"><div className="h-8 w-48 animate-pulse bg-[#eee9e1]" /><div className="mt-8 h-40 animate-pulse bg-[#f0ede7]" /></main>;
  if (!state.items.length) return <main className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center"><ShoppingBag size={34} className="mb-5 text-[#9a7950]" /><h1 className="font-serif text-3xl">Your bag is waiting</h1><p className="mt-3 text-sm text-[#81796e]">Pieces you love will appear here.</p><Link href="/products" className="mt-7 bg-[#282621] px-7 py-3 text-[10px] font-semibold tracking-[.17em] text-white">CONTINUE SHOPPING</Link></main>;
  return <main className="mx-auto min-h-[65vh] max-w-[1280px] px-4 py-10 sm:px-8 lg:px-12">
    <div className="mb-8"><p className="text-[9px] font-semibold tracking-[.24em] text-[#9a7950]">YOUR SELECTION</p><h1 className="mt-2 font-serif text-3xl sm:text-4xl">Shopping bag <span className="font-sans text-sm text-[#8b8479]">({state.items.length})</span></h1></div>
    {error && <p role="alert" className="mb-5 border border-[#e7d4ce] bg-[#fbf3f0] px-4 py-3 text-sm text-[#8c4b3d]">{error}</p>}
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]"><section className="space-y-4">
      {state.items.map(item => { const id = itemKey(item); const price = item.variant.priceOverride || item.product.price; return <article key={id} className="flex gap-4 border-b border-[#e7e1d8] pb-5">
        <input type="checkbox" checked={selected.includes(id)} onChange={() => toggle(id)} aria-label={"Select " + item.product.title} className="mt-2 h-4 w-4 accent-[#8e704b]" />
        <Link href={"/product/" + item.product.slug} className="h-32 w-24 shrink-0 bg-[#eeeae3] sm:h-40 sm:w-32"><img src={item.product.thumbnail || item.product.images?.[0]?.url || ""} alt={item.product.title} className="h-full w-full object-cover" /></Link>
        <div className="min-w-0 flex-1"><Link href={"/product/" + item.product.slug} className="font-serif text-lg leading-6 hover:text-[#9a7950]">{item.product.title}</Link><p className="mt-2 text-xs text-[#81796e]">{item.variant.size ? "Size: " + item.variant.size : ""}{item.variant.color ? " · Colour: " + item.variant.color : ""}</p><p className="mt-2 text-sm font-semibold">₹{price.toLocaleString("en-IN")}</p>
          <div className="mt-4 flex items-center gap-3"><div className="flex h-8 items-center border border-[#d9d2c7]"><button type="button" aria-label="Decrease quantity" onClick={() => dispatch({ type: "DECREASE_QTY", payload: { productId: item.product._id, size: item.variant.size, color: item.variant.color } })} className="w-8">−</button><span className="w-7 text-center text-xs">{item.quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => dispatch({ type: "INCREASE_QTY", payload: { productId: item.product._id, size: item.variant.size, color: item.variant.color } })} className="w-8">+</button></div><button type="button" onClick={() => dispatch({ type: "REMOVE_FROM_CART", payload: { productId: item.product._id, size: item.variant.size, color: item.variant.color } })} className="flex items-center gap-1 text-[11px] text-[#81796e] hover:text-[#a34d43]"><Trash2 size={13} /> Remove</button></div>
        </div><p className="hidden text-sm font-semibold sm:block">₹{(price * item.quantity).toLocaleString("en-IN")}</p></article>; })}
      <div className="flex flex-wrap justify-between gap-3 pt-2"><button type="button" onClick={() => setSelected(state.items.map(itemKey))} className="text-[10px] font-semibold tracking-wider underline underline-offset-4">SELECT ALL</button><button type="button" onClick={() => dispatch({ type: "CLEAR_CART" })} className="text-[10px] font-semibold tracking-wider text-[#8a5147] underline underline-offset-4">CLEAR BAG</button></div>
    </section><aside className="h-fit border border-[#e7e1d8] bg-white p-6"><h2 className="font-serif text-xl">Order summary</h2><div className="mt-6 flex justify-between text-sm"><span className="text-[#81796e]">Selected items</span><span>{chosen.reduce((sum, item) => sum + item.quantity, 0)}</span></div><div className="mt-4 flex justify-between text-sm"><span className="text-[#81796e]">Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div><div className="mt-4 flex justify-between text-sm"><span className="text-[#81796e]">Shipping</span><span className="text-xs text-[#81796e]">Calculated at checkout</span></div><div className="my-6 border-t border-[#e7e1d8]" /><div className="flex justify-between font-semibold"><span>Estimated total</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div><p className="mt-2 text-[10px] leading-5 text-[#8a8277]">Final payable amount, shipping and applicable discounts are confirmed by the server during checkout.</p><button type="button" disabled={!chosen.length} onClick={checkout} className="mt-6 w-full bg-[#282621] py-4 text-[10px] font-semibold tracking-[.18em] text-white transition hover:bg-[#514a3d] disabled:cursor-not-allowed disabled:opacity-40">PROCEED TO CHECKOUT</button><Link href="/products" className="mt-4 block text-center text-[10px] tracking-wider underline underline-offset-4">CONTINUE SHOPPING</Link></aside></div>
  </main>;
}
