import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import ProductCard from "@/components/ui/product/ProductCard";
import type { Product } from "@/components/ui/product/product.types";

export const metadata: Metadata = {
  title: "RKFashion House | Thoughtful Fashion, Everyday",
  description: "Discover considered fashion for men, women and kids. Shop clothing, footwear, bags, jewellery and accessories at RKFashion House.",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getProducts(filter: string): Promise<Product[]> {
  if (!API_URL) return [];
  try {
    const response = await fetch(API_URL + "/api/products?filter=" + filter + "&limit=8", { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const data = await response.json();
    const items = Array.isArray(data) ? data : data.products || [];
    return items.map((item: any) => ({ ...item, _id: item._id || item.id }));
  } catch {
    return [];
  }
}

async function getMarketplaceContent() {
  if (!API_URL) return { hero: null, brands: [] as any[] };
  try {
    const [bannerResponse, brandResponse] = await Promise.all([
      fetch(API_URL + "/api/marketplace/banners?placement=home-hero", { next: { revalidate: 120 } }),
      fetch(API_URL + "/api/marketplace/brands?featured=true&limit=12", { next: { revalidate: 300 } })
    ]);
    const [bannerData, brandData] = await Promise.all([
      bannerResponse.ok ? bannerResponse.json() : Promise.resolve({ banners: [] }),
      brandResponse.ok ? brandResponse.json() : Promise.resolve({ items: [] })
    ]);
    return { hero: bannerData.banners?.[0] || null, brands: brandData.items || [] };
  } catch {
    return { hero: null, brands: [] as any[] };
  }
}

const collections = [
  { title: "The everyday edit", subtitle: "Easy pieces, considered details", slug: "western-wear", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85" },
  { title: "Celebration dressing", subtitle: "A little something extraordinary", slug: "ethnic-wear", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85" },
  { title: "The finishing touch", subtitle: "Accessories that make it yours", slug: "accessories", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85" }
];

const categoryTiles = [
  ["Men", "men"], ["Women", "women"], ["Kids", "kids"], ["Ethnic wear", "ethnic-wear"],
  ["Western wear", "western-wear"], ["Footwear", "footwear"], ["Accessories", "accessories"], ["Watches", "watches"]
];

export default async function HomePage() {
  const [newArrivals, bestSellers, trending, marketplace] = await Promise.all([
    getProducts("new"), getProducts("best"), getProducts("featured"), getMarketplaceContent()
  ]);
  const brands = marketplace.brands.length
    ? marketplace.brands.map((brand: any) => brand.name)
    : Array.from(new Set([...newArrivals, ...bestSellers, ...trending].map(p => p.brand).filter(Boolean))).slice(0, 8);
  const hero = marketplace.hero;

  return (
    <div>
      <section className="relative isolate min-h-[590px] overflow-hidden bg-[#ded6ca] sm:min-h-[650px]">
        <Image src={hero?.image?.url || "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=90"} alt={hero?.image?.alt || hero?.title || "Contemporary fashion editorial"} fill priority unoptimized className="object-cover object-[center_35%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171612]/70 via-[#171612]/25 to-transparent" />
        <div className="relative mx-auto flex min-h-[590px] max-w-[1440px] items-center px-6 py-20 sm:min-h-[650px] sm:px-10 lg:px-14">
          <div className="max-w-xl text-white">
            <p className="mb-5 text-[10px] font-semibold tracking-[.3em] text-[#e3d0b1] sm:text-xs">{hero?.subtitle || "THE NEW SEASON · 2026"}</p>
            <h1 className="font-serif text-5xl leading-[1.08] tracking-[-.035em] sm:text-6xl lg:text-7xl">{hero?.title || <>Wear what<br /><em className="font-normal">moves you.</em></>}</h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/85 sm:text-base">A considered collection of clothing, footwear and finishing touches for every version of you.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={hero?.href || "/products"} className="bg-[#f5f1e9] px-7 py-3.5 text-[10px] font-semibold tracking-[.18em] text-[#28251f] transition hover:bg-white">DISCOVER THE EDIT</Link>
              <Link href="/category/women" className="border border-white/70 px-7 py-3.5 text-[10px] font-semibold tracking-[.18em] text-white transition hover:bg-white/10">SHOP WOMEN</Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-7 right-7 hidden text-[9px] tracking-[.25em] text-white/75 md:block">RK FASHION HOUSE — EST. WITH PURPOSE</div>
      </section>

      <section className="border-b border-[#e9e5df] bg-[#f2efe9]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-5 px-6 py-6 text-center sm:grid-cols-4 sm:px-10">
          {[["01", "CURATED STYLE"], ["02", "FASHION FOR ALL"], ["03", "SECURE CHECKOUT"], ["04", "CUSTOMER FIRST"]].map(([n, label]) => <div key={n}><span className="mr-2 text-[9px] text-[#a28761]">{n}</span><span className="text-[9px] font-semibold tracking-[.16em] text-[#5f5a51]">{label}</span></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
        <div className="mb-8 flex items-end justify-between"><div><p className="mb-2 text-[9px] font-semibold tracking-[.24em] text-[#9a7950]">FIND YOUR FIT</p><h2 className="font-serif text-3xl sm:text-4xl">Shop by category</h2></div><Link href="/products" className="hidden text-[10px] font-semibold tracking-[.14em] underline underline-offset-4 sm:block">VIEW EVERYTHING</Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {categoryTiles.map(([name, slug], index) => <Link key={slug} href={"/category/" + slug} className="group flex min-h-24 items-center justify-between border border-[#e8e2d9] bg-white px-4 py-5 transition hover:border-[#b39a77] hover:bg-[#f7f4ef] sm:min-h-28 sm:px-6"><span className="font-serif text-lg sm:text-xl">{name}</span><span className="text-sm text-[#a28761] transition group-hover:translate-x-1">↗</span></Link>)}
        </div>
      </section>

      <CollectionBand />
      <ProductSection title="New arrivals" eyebrow="JUST LANDED" products={newArrivals} href="/products?filter=new" />
      <section className="bg-[#e9e3d9]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-6 py-14 sm:px-10 md:grid-cols-2 lg:px-14 lg:py-20">
          <div><p className="mb-3 text-[9px] font-semibold tracking-[.25em] text-[#8b704d]">THE OCCASION EDIT</p><h2 className="max-w-md font-serif text-4xl leading-tight sm:text-5xl">Moments worth dressing for.</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#625c52]">From everyday essentials to the pieces you save for something special, find a look that feels like you.</p><Link href="/category/ethnic-wear" className="mt-7 inline-flex border-b border-[#776448] pb-2 text-[10px] font-semibold tracking-[.16em]">EXPLORE THE EDIT ↗</Link></div>
          <div className="relative aspect-[5/4] overflow-hidden"><Image src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1100&q=85" alt="Indian occasion wear collection" fill unoptimized className="object-cover" /></div>
        </div>
      </section>
      <ProductSection title="Trending now" eyebrow="THE MOST WANTED" products={trending} href="/products?filter=featured" />
      <ProductSection title="Best sellers" eyebrow="LOVED BY YOU" products={bestSellers} href="/products?filter=best" alternate />

      <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-14">
        <div className="border-y border-[#e8e2d9] py-12 text-center">
          <p className="mb-3 text-[9px] font-semibold tracking-[.25em] text-[#9a7950]">THE LABEL DIRECTORY</p>
          <h2 className="font-serif text-3xl">Discover the names behind the look</h2>
          {brands.length ? <div className="mt-9 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">{brands.map(brand => <Link key={brand} href={"/products?brand=" + encodeURIComponent(brand as string)} className="font-serif text-lg text-[#777067] transition hover:text-[#9a7950]">{brand}</Link>)}</div> : <p className="mt-4 text-sm text-[#817b72]">Explore labels and independent sellers across our growing collection.</p>}
        </div>
      </section>

      <section className="bg-[#282621] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-6 py-14 sm:px-10 md:grid-cols-[1fr_auto] md:items-center lg:px-14">
          <div><p className="mb-3 text-[9px] tracking-[.25em] text-[#d0b58c]">A NOTE FROM RKFASHION</p><h2 className="font-serif text-3xl sm:text-4xl">Good style. Thoughtfully found.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-white/65">Explore clothing, footwear and accessories selected for how you live, work and celebrate.</p></div>
          <Link href="/products" className="inline-flex w-fit border border-[#cbb28e] px-7 py-3.5 text-[10px] font-semibold tracking-[.17em] transition hover:bg-white hover:text-[#282621]">SHOP THE COLLECTION</Link>
        </div>
      </section>
    </div>
  );
}

function CollectionBand() {
  const items = [
    { title: "The everyday edit", subtitle: "Easy pieces, considered details", slug: "western-wear", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85" },
    { title: "Celebration dressing", subtitle: "A little something extraordinary", slug: "ethnic-wear", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85" },
    { title: "The finishing touch", subtitle: "Accessories that make it yours", slug: "accessories", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85" }
  ];
  return <section className="mx-auto max-w-[1440px] px-6 pb-16 sm:px-10 lg:px-14 lg:pb-24"><div className="grid gap-4 md:grid-cols-3">{items.map(item => <Link href={"/category/" + item.slug} key={item.slug} className="group"><div className="relative aspect-[4/5] overflow-hidden bg-[#e8e1d7]"><Image src={item.image} alt={item.title} fill unoptimized className="object-cover transition duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" /><div className="absolute bottom-6 left-6 text-white"><h3 className="font-serif text-2xl">{item.title}</h3><p className="mt-1 text-xs text-white/80">{item.subtitle}</p></div></div></Link>)}</div></section>;
}

function ProductSection({ title, eyebrow, products, href, alternate = false }: { title: string; eyebrow: string; products: Product[]; href: string; alternate?: boolean }) {
  if (!products.length) return null;
  return <section className={alternate ? "bg-[#f1eee8]" : "bg-[#fbfaf8]"}>
    <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-14 lg:py-20">
      <div className="mb-8 flex items-end justify-between"><div><p className="mb-2 text-[9px] font-semibold tracking-[.25em] text-[#9a7950]">{eyebrow}</p><h2 className="font-serif text-3xl sm:text-4xl">{title}</h2></div><Link href={href} className="text-[10px] font-semibold tracking-[.14em] underline underline-offset-4">VIEW ALL ↗</Link></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{products.slice(0, 8).map(product => <ProductCard key={product._id} product={product} />)}</div>
    </div>
  </section>;
}
