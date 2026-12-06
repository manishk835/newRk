import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ui/product/ProductCard";
import CategorySort from "@/components/ui/category/CategorySort";
import BrandFilter from "@/components/ui/category/BrandFilter";
import PriceFilter from "@/components/ui/category/PriceFilter";
import ClearFilters from "@/components/ui/category/ClearFilters";
import StickyActiveFilters from "@/components/ui/category/StickyActiveFilters";
import SubCategoryFilter from "@/components/ui/category/SubCategoryFilter";
import SizeFilter from "@/components/ui/category/SizeFilter";
import ColorFilter from "@/components/ui/category/ColorFilter";
import RatingFilter from "@/components/ui/category/RatingFilter";
import MobileFilterDrawer from "@/components/ui/category/MobileFilterDrawer";
import type { Product } from "@/components/ui/product/product.types";

const API = process.env.NEXT_PUBLIC_API_URL;
const fashionCollections: Record<string, { title: string; type: string }> = {
  men: { title: "Men", type: "men" },
  women: { title: "Women", type: "women" },
  kids: { title: "Kids", type: "kids" },
  "ethnic-wear": { title: "Ethnic wear", type: "ethnic-wear" },
  "western-wear": { title: "Western wear", type: "western-wear" },
  footwear: { title: "Footwear", type: "footwear" },
  accessories: { title: "Accessories", type: "accessories" },
  "bags-jewellery": { title: "Bags & jewellery", type: "bags-jewellery" },
  watches: { title: "Watches", type: "watches" }
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ type?: string; sort?: string; brand?: string; size?: string; color?: string; rating?: string; minPrice?: string; maxPrice?: string; page?: string; available?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = fashionCollections[slug]?.title || slug.replaceAll("-", " ");
  return { title: label + " Fashion | RKFashion House", description: "Discover " + label + " clothing, footwear and accessories at RKFashion House." };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const filtersQuery = (await searchParams) || {};
  const collection = fashionCollections[slug];
  const category = collection ? "fashion" : slug;
  const query = new URLSearchParams();
  const type = filtersQuery.type || collection?.type;
  if (type) query.set("type", type);
  if (filtersQuery.sort) query.set("sort", filtersQuery.sort);
  const currentPage = Math.max(1, Number(filtersQuery.page) || 1);
  query.set("page", String(currentPage));
  query.set("limit", "24");
  if (filtersQuery.available === "true") query.set("available", "true");
  if (filtersQuery.brand) query.set("brand", filtersQuery.brand);
  if (filtersQuery.rating) query.set("rating", filtersQuery.rating);
  if (filtersQuery.minPrice) query.set("minPrice", filtersQuery.minPrice);
  if (filtersQuery.maxPrice) query.set("maxPrice", filtersQuery.maxPrice);
  const attributes: Record<string, string[]> = {};
  if (filtersQuery.size) attributes.size = filtersQuery.size.split(",");
  if (filtersQuery.color) attributes.color = filtersQuery.color.split(",");
  if (Object.keys(attributes).length) query.set("attributes", JSON.stringify(attributes));

  let products: Product[] = [];
  let filters: any = { brands: [], subCategories: [], sizes: [], colors: [], ratings: [5,4,3,2,1], priceRange: { minPrice: 0, maxPrice: 0 } };
  let error = false;
  let total = 0;
  try {
    if (!API) throw new Error("Store API is not configured.");
    const response = await fetch(API + "/api/products/category/" + encodeURIComponent(category) + (query.size ? "?" + query.toString() : ""), { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load this collection.");
    const data = await response.json();
    products = data.products || [];
    total = Number(data.total ?? data.pagination?.total ?? products.length);
    filters = { ...filters, ...(data.filters || {}) };
    const sizes = new Set<string>();
    const colors = new Set<string>();
    products.forEach((product: any) => (product.variants || []).forEach((variant: any) => {
      const attrs = variant.attributes || {};
      if (variant.size || attrs.size) sizes.add(String(variant.size || attrs.size));
      if (variant.color || attrs.color) colors.add(String(variant.color || attrs.color));
    }));
    filters.sizes = Array.from(sizes).map(value => ({ _id: value, count: 0 }));
    filters.colors = Array.from(colors).map(value => ({ _id: value, count: 0 }));
  } catch {
    error = true;
  }

  const title = collection?.title || slug.replaceAll("-", " ");
  return <main className="min-h-screen bg-[#fbfaf8]">
    <section className="border-b border-[#e8e2d9] bg-[#f2efe9] px-6 py-12 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-[1440px]"><p className="text-[9px] font-semibold tracking-[.24em] text-[#9a7950]">THE RKFASHION EDIT</p><h1 className="mt-3 font-serif text-4xl capitalize sm:text-5xl">{title}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#756e63]">Explore thoughtfully selected styles, from everyday essentials to pieces made for your moments.</p></div>
    </section>
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-14">
      <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
        <aside className="hidden h-fit border border-[#e8e2d9] bg-white p-5 lg:block"><h2 className="mb-5 text-xs font-semibold tracking-[.15em]">FILTER BY</h2><SubCategoryFilter subCategories={filters.subCategories || []} /><SizeFilter sizes={filters.sizes || []} /><ColorFilter colors={filters.colors || []} /><BrandFilter brands={filters.brands || []} /><RatingFilter ratings={filters.ratings || []} /><PriceFilter priceRange={filters.priceRange || { minPrice: 0, maxPrice: 0 }} /></aside>
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-[#81796e]">{total} pieces in this edit</p><div className="flex items-center gap-3"><ClearFilters /><CategorySort /></div></div>
          <div className="mb-4 flex items-center justify-between gap-3 text-xs text-[#6f685e]">
            <span>Availability</span>
            <Link href={(() => { const p = new URLSearchParams(); Object.entries(filtersQuery).forEach(([k,v]) => { if (k !== "page" && v) p.set(k,String(v)); }); if (filtersQuery.available === "true") p.delete("available"); else p.set("available","true"); return "?" + p.toString(); })()} className="underline underline-offset-4">{filtersQuery.available === "true" ? "Show all items" : "In-stock only"}</Link>
          </div>
          <StickyActiveFilters />
          {error ? <div className="border border-[#e7d4ce] bg-[#fbf3f0] p-8 text-center text-sm text-[#8c4b3d]">We couldn't load this collection. Please check your connection and try again.</div> : !products.length ? <div className="border border-dashed border-[#d9d2c7] p-14 text-center"><h2 className="font-serif text-2xl">Nothing here just yet</h2><p className="mt-2 text-xs text-[#81796e]">Try another collection or clear your filters.</p></div> : <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">{products.map(product => <ProductCard key={product._id} product={product} />)}</div>}
          {total > 24 && <nav aria-label="Product pages" className="mt-10 flex flex-wrap justify-center gap-2">{Array.from({length:Math.ceil(total/24)},(_,i)=>i+1).map(page=>{const p=new URLSearchParams();Object.entries(filtersQuery).forEach(([k,v])=>{if(v)p.set(k,String(v));});p.set("page",String(page));return <Link key={page} href={"?"+p.toString()} aria-current={page===currentPage?"page":undefined} className={"min-w-9 border px-3 py-2 text-center text-xs "+(page===currentPage?"border-[#282621] bg-[#282621] text-white":"border-[#ded8ce] bg-white text-[#5f5a51]")}>{page}</Link>;})}</nav>}
          <MobileFilterDrawer brands={filters.brands || []} subCategories={filters.subCategories || []} sizes={filters.sizes || []} colors={filters.colors || []} ratings={filters.ratings || []} priceRange={filters.priceRange || { minPrice: 0, maxPrice: 0 }} />
        </div>
      </div>
    </section>
  </main>;
}
