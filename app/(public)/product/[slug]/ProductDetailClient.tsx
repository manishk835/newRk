"use client";

import { useMemo, useState } from "react";
import { Heart, ZoomIn, Truck, ShieldCheck, Ruler, CheckCircle2 } from "lucide-react";
import { useCart } from "@/features/cart/CartContext";
import { useWishlist } from "@/app/hooks/useWishlist";
import type { Product } from "@/components/ui/product/product.types";

export default function ProductDetailClient({ product }: { product: Product }) {
  const variants = product.variants || [];
  const variantSize = (variant: any) => variant.size || variant.attributes?.size || (variant.name?.includes("/") ? variant.name.split("/")[0].trim() : "");
  const variantColor = (variant: any) => variant.color || variant.attributes?.color || (variant.name?.includes("/") ? variant.name.split("/").slice(1).join("/").trim() : "");
  const sizes = Array.from(new Set(variants.map(v => variantSize(v)).filter(Boolean)));
  const [selectedSize, setSelectedSize] = useState(sizes[0] || "");
  const colors = Array.from(new Set(variants.filter(v => !selectedSize || variantSize(v) === selectedSize).map(v => variantColor(v)).filter(Boolean)));
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const selectedVariant = useMemo(() => variants.find(v => (!selectedSize || variantSize(v) === selectedSize) && (!selectedColor || variantColor(v) === selectedColor)), [variants, selectedSize, selectedColor]);
  const stock = selectedVariant?.stock ?? product.totalStock ?? 0;
  const [activeImage, setActiveImage] = useState(product.thumbnail || product.images?.[0]?.url || "");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinMessage, setPinMessage] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const { addItem, error: cartError } = useCart();
  const { wishlist, toggleWishlist, error: wishlistError } = useWishlist();
  const images = Array.from(new Set([product.thumbnail, ...(product.images || []).map(image => image.url)].filter(Boolean)));
  const price = selectedVariant?.priceOverride ?? product.price;
  const discount = product.originalPrice && product.originalPrice > price ? Math.round((product.originalPrice - price) / product.originalPrice * 100) : product.discountPercent || 0;
  const saved = wishlist.includes(product._id);

  async function handleAdd() {
    if (!selectedVariant && variants.length) { setNotice("Please select an available size and colour."); return; }
    if (stock < 1) { setNotice("This option is currently out of stock."); return; }
    if (!selectedVariant) { setNotice("This product has no purchasable variant configured. Please contact the store."); return; }
    setAdding(true); setNotice("");
    const ok = await addItem(product, { size: variantSize(selectedVariant), color: variantColor(selectedVariant), sku: selectedVariant.sku, stock: selectedVariant.stock, priceOverride: selectedVariant.priceOverride }, quantity);
    setAdding(false);
    setNotice(ok ? "Added to your shopping bag." : "We couldn't add this item. " + (cartError || "Please sign in and try again."));
  }

  async function checkPin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pin)) { setPinMessage("Enter a valid 6-digit Indian PIN code."); return; }
    setPinLoading(true); setPinMessage("");
    try {
      const response = await fetch("https://api.postalpincode.in/pincode/" + pin);
      const data = await response.json(); const record = data?.[0];
      if (record?.Status === "Success" && record.PostOffice?.length) { const office = record.PostOffice[0]; setPinMessage("PIN verified for " + office.District + ", " + office.State + ". Final courier serviceability is confirmed at checkout."); }
      else setPinMessage("We couldn't verify this PIN code. Please check the number.");
    } catch { setPinMessage("PIN verification is temporarily unavailable. Please try again later."); }
    finally { setPinLoading(false); }
  }

  return <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-14 lg:py-12">
    <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
      <div className="grid gap-3 sm:grid-cols-[76px_1fr]">
        <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">{images.map((image, index) => <button key={image} type="button" onClick={() => setActiveImage(image)} aria-label={"View product image " + (index + 1)} className={"relative h-20 w-16 shrink-0 overflow-hidden border " + (activeImage === image ? "border-[#8e704b]" : "border-[#e7e1d8]")}><img src={image} alt="" className="h-full w-full object-cover" /></button>)}</div>
        <div className="relative order-1 min-h-[420px] bg-[#f0ede7] sm:order-2 sm:min-h-[650px]">
          {activeImage ? <img src={activeImage} alt={product.title} className="h-full min-h-[420px] w-full cursor-zoom-in object-cover sm:min-h-[650px]" onClick={() => setZoomOpen(true)} /> : <div className="flex min-h-[420px] items-center justify-center text-sm text-[#888176]">Product image unavailable</div>}
          <button type="button" onClick={() => setZoomOpen(true)} aria-label="Zoom product image" className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow"><ZoomIn size={18} /></button>
          {discount > 0 && <span className="absolute left-4 top-4 bg-[#282621] px-3 py-1.5 text-[10px] tracking-wider text-white">{discount}% OFF</span>}
        </div>
      </div>
      <div className="lg:sticky lg:top-32 lg:self-start">
        <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#9a7950]">{product.brand || "RKFASHION COLLECTION"}</p>
        <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{product.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3"><span className="text-xl font-semibold">₹{price.toLocaleString("en-IN")}</span>{product.originalPrice && product.originalPrice > price && <span className="text-sm text-[#938c81] line-through">₹{product.originalPrice.toLocaleString("en-IN")}</span>}{discount > 0 && <span className="text-xs font-semibold text-[#8b704d]">{discount}% savings</span>}</div>
        {product.rating ? <p className="mt-3 text-xs text-[#786f63]">★ {product.rating.toFixed(1)} {product.reviewsCount ? "· " + product.reviewsCount + " customer reviews" : "· Customer rating"}</p> : <p className="mt-3 text-xs text-[#938c81]">Be the first to share your experience</p>}
        <div className="my-7 border-t border-[#e7e1d8]" />
        {sizes.length > 0 && <div className="mb-6"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-semibold tracking-wide">SELECT SIZE</span><button type="button" onClick={() => setSizeGuideOpen(true)} className="flex items-center gap-1 text-[11px] text-[#8e704b] underline underline-offset-4"><Ruler size={13} /> Size guide</button></div><div className="flex flex-wrap gap-2">{sizes.map(size => <button key={size} type="button" onClick={() => { setSelectedSize(size); const first = variants.find(v => variantSize(v) === size && v.stock > 0); setSelectedColor(first ? variantColor(first) : ""); setQuantity(1); }} className={"min-w-12 border px-4 py-3 text-xs transition " + (selectedSize === size ? "border-[#282621] bg-[#282621] text-white" : "border-[#d9d2c7] bg-white hover:border-[#8e704b]")}>{size}</button>)}</div></div>}
        {colors.length > 0 && <div className="mb-6"><p className="mb-3 text-xs font-semibold tracking-wide">COLOUR · <span className="font-normal text-[#81796e]">{selectedColor}</span></p><div className="flex flex-wrap gap-2">{colors.map(color => <button key={color} type="button" onClick={() => { setSelectedColor(color); setQuantity(1); }} className={"border px-4 py-2.5 text-xs capitalize transition " + (selectedColor === color ? "border-[#282621] bg-[#282621] text-white" : "border-[#d9d2c7] bg-white hover:border-[#8e704b]")}>{color}</button>)}</div></div>}
        <p className={"mb-5 text-xs " + (stock > 0 ? "text-[#55765b]" : "text-[#a34d43]")}>{stock > 0 ? "In stock · " + stock + " available for this option" : "Currently unavailable"}</p>
        <div className="mb-4 flex items-center gap-3"><div className="flex h-12 items-center border border-[#d9d2c7]"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(q => Math.max(1, q - 1))} className="h-full w-10">−</button><span className="w-8 text-center text-sm">{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity(q => Math.min(stock || 1, q + 1))} className="h-full w-10">+</button></div><button type="button" disabled={adding || stock < 1} onClick={() => void handleAdd()} className="h-12 flex-1 bg-[#282621] px-5 text-[10px] font-semibold tracking-[.18em] text-white transition hover:bg-[#514a3d] disabled:cursor-not-allowed disabled:opacity-50">{adding ? "ADDING..." : "ADD TO BAG"}</button><button type="button" onClick={() => void toggleWishlist(product._id)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} className="flex h-12 w-12 items-center justify-center border border-[#d9d2c7] bg-white"><Heart size={19} fill={saved ? "currentColor" : "none"} /></button></div>
        {(notice || cartError || wishlistError) && <p role="status" className="mb-4 text-xs text-[#8b704d]">{notice || cartError || wishlistError}</p>}
        <form onSubmit={checkPin} className="mt-7 border border-[#e7e1d8] bg-white p-4"><div className="mb-3 flex items-center gap-2"><Truck size={17} className="text-[#8e704b]" /><span className="text-xs font-semibold">CHECK DELIVERY PIN CODE</span></div><div className="flex gap-2"><input value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="postal-code" placeholder="Enter 6-digit PIN code" aria-label="Delivery PIN code" className="h-11 min-w-0 flex-1 border border-[#ded8ce] px-3 text-xs outline-none focus:border-[#8e704b]" /><button disabled={pinLoading} className="bg-[#eee9e1] px-4 text-[10px] font-semibold tracking-wider disabled:opacity-50">{pinLoading ? "CHECKING" : "CHECK"}</button></div>{pinMessage && <p role="status" className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-[#6d665b]"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#66816a]" />{pinMessage}</p>}</form>
        <div className="mt-6 grid grid-cols-2 gap-3 text-[11px] text-[#6e675d]"><div className="flex items-center gap-2"><ShieldCheck size={16} /> Secure checkout</div><div className="flex items-center gap-2"><Truck size={16} /> Delivery updates</div></div>
        <div className="my-7 border-t border-[#e7e1d8]" /><h2 className="mb-3 text-xs font-semibold tracking-[.15em]">PRODUCT DETAILS</h2><p className="whitespace-pre-line text-sm leading-7 text-[#716a60]">{product.description || product.shortDescription || "Product details will be updated by the seller."}</p>
        <div className="mt-5 space-y-2 text-xs text-[#716a60]">{product.material && <p><span className="font-semibold text-[#39352f]">Material:</span> {product.material}</p>}{product.fit && <p><span className="font-semibold text-[#39352f]">Fit:</span> {product.fit}</p>}{product.pattern && <p><span className="font-semibold text-[#39352f]">Pattern:</span> {product.pattern}</p>}{product.careInstructions && <p><span className="font-semibold text-[#39352f]">Care:</span> {product.careInstructions}</p>}</div>
        <div className="mt-8 border-t border-[#e7e1d8] pt-6"><h2 className="text-xs font-semibold tracking-[.15em]">CUSTOMER REVIEWS</h2>{product.rating && <p className="mt-3 text-sm">★ {product.rating.toFixed(1)} / 5 <span className="text-xs text-[#938c81]">({product.reviewsCount || 0} ratings)</span></p>}<p className="mt-3 text-xs leading-6 text-[#81796e]">{product.reviewsCount ? "Customer feedback is reflected in the rating above." : "No customer reviews have been published for this product yet."}</p></div>
      </div>
    </div>
    {zoomOpen && <div role="dialog" aria-modal="true" aria-label="Product image zoom" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setZoomOpen(false)}><button type="button" aria-label="Close image zoom" className="absolute right-5 top-5 text-3xl text-white">×</button><img src={activeImage} alt={product.title} className="max-h-[92vh] max-w-[92vw] object-contain" /></div>}
    {sizeGuideOpen && <div role="dialog" aria-modal="true" aria-label="Size guide" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4" onClick={() => setSizeGuideOpen(false)}><div className="w-full max-w-lg bg-[#fbfaf8] p-6 sm:p-8" onClick={e => e.stopPropagation()}><div className="flex items-center justify-between"><h2 className="font-serif text-2xl">Size guide</h2><button type="button" aria-label="Close size guide" onClick={() => setSizeGuideOpen(false)} className="text-2xl">×</button></div><p className="mt-3 text-xs leading-6 text-[#81796e]">Use this as a general fit reference. Measurements can vary by brand and garment; check the product description for seller-specific details.</p><table className="mt-6 w-full border-collapse text-left text-xs"><thead><tr className="border-b border-[#ded8ce]"><th className="py-3">Size</th><th>Chest (in)</th><th>Waist (in)</th></tr></thead><tbody>{[["S","36–38","30–32"],["M","38–40","32–34"],["L","40–42","34–36"],["XL","42–44","36–38"],["XXL","44–46","38–40"]].map(row => <tr key={row[0]} className="border-b border-[#eee9e1]"><td className="py-3 font-semibold">{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody></table><p className="mt-4 text-[10px] text-[#8a8277]">General apparel reference only — not a guaranteed garment measurement.</p></div></div>}
  </section>;
}
