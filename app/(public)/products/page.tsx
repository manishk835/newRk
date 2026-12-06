// ======================================================
// 📄 app/(public)/products/page.tsx (UPDATED)
// ======================================================

import type { Metadata } from "next";
import ProductCard from "@/components/ui/product/ProductCard";

import BrandFilter from "@/components/ui/category/BrandFilter";
import ColorFilter from "@/components/ui/category/ColorFilter";
import PriceFilter from "@/components/ui/category/PriceFilter";
import RatingFilter from "@/components/ui/category/RatingFilter";
import SizeFilter from "@/components/ui/category/SizeFilter";
import SubCategoryFilter from "@/components/ui/category/SubCategoryFilter";

import StickyActiveFilters from "@/components/ui/category/StickyActiveFilters";
import ClearFilters from "@/components/ui/category/ClearFilters";
import CategorySort from "@/components/ui/category/CategorySort";
import MobileFilterDrawer from "@/components/ui/category/MobileFilterDrawer";

import { fetchAllProducts } from "@/lib/api";
import type { Product } from "@/components/ui/product/product.types";

export const revalidate = 60;

/* ====================================================== */

type SearchParams = {
  sort?: string;
  brand?: string;
  size?: string;
  color?: string;
  rating?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: string;
  filter?: string;
  category?: string;
};

type ProductsPageProps = {
  searchParams?: Promise<SearchParams>;
};

/* ====================================================== */

export async function generateMetadata(
  { searchParams }: ProductsPageProps
): Promise<Metadata> {

  const sp = (await searchParams) || {};

  let title = "All Products | RK Fashion";
  let description = "Browse products across categories.";

  if (sp.filter === "featured") title = "Featured Products";
  if (sp.filter === "new") title = "New Arrivals";
  if (sp.filter === "best") title = "Best Sellers";
  if (sp.brand) title = `${sp.brand} Products`;

  return {
    title,
    description,
  };
}

/* ====================================================== */

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {

  const sp = (await searchParams) || {};
  const currentPage = Number(sp.page) || 1;

  let products: Product[] = [];
  let total = 0;

  let filters: any = {
    brands: [],
    subCategories: [],
    sizes: [],
    colors: [],
    ratings: [],
    priceRange: { minPrice: 0, maxPrice: 0 },
  };

  let error = false;

  try {
    const data = await fetchAllProducts({
      ...sp,
      page: sp.page || "1",
    });

    products = data.products || [];
    filters = data.filters || filters;
    total = data.total || products.length;
    const sizes = new Set<string>();
    const colors = new Set<string>();
    products.forEach((product: any) => (product.variants || []).forEach((variant: any) => {
      const attrs = variant.attributes || {};
      if (variant.size || attrs.size) sizes.add(String(variant.size || attrs.size));
      if (variant.color || attrs.color) colors.add(String(variant.color || attrs.color));
    }));
    filters.sizes = Array.from(sizes).map(value => ({ _id: value, count: 0 }));
    filters.colors = Array.from(colors).map(value => ({ _id: value, count: 0 }));

  } catch (err) {
    console.error("Fetch error:", err);
    error = true;
  }

  /* ================= TITLE ================= */

  let pageTitle = "All Products";

  if (sp.filter === "featured") pageTitle = "Featured Products";
  if (sp.filter === "new") pageTitle = "New Arrivals";
  if (sp.filter === "best") pageTitle = "Best Sellers";
  if (sp.brand) pageTitle = `${sp.brand} Products`;

  return (
    <div className="pt-24 bg-gray-50 dark:bg-black min-h-screen transition-colors duration-300">

      {/* HEADER */}
      <section className="border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 transition-colors duration-300">

        <div className="container mx-auto px-6 py-10">

          <h1 className="text-3xl font-bold text-black dark:text-white">
            {pageTitle}
          </h1>

        </div>
      </section>

      {/* CONTENT */}
      <section className="container mx-auto px-6 py-16">

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">

          {/* FILTERS */}
          <aside className="hidden lg:block border border-gray-200 dark:border-zinc-800 rounded-xl p-6 sticky top-28 bg-white dark:bg-zinc-900 transition-colors duration-300">

            <h3 className="font-semibold text-black dark:text-white mb-4">
              Filters
            </h3>

            <SubCategoryFilter subCategories={filters.subCategories} />
            <SizeFilter sizes={filters.sizes} />
            <ColorFilter colors={filters.colors} />
            <BrandFilter brands={filters.brands} />
            <RatingFilter ratings={filters.ratings} />
            <PriceFilter priceRange={filters.priceRange} />

          </aside>

          {/* PRODUCTS */}
          <div className="lg:col-span-3">

            {/* TOP */}
            <div className="flex justify-between mb-6">

              <p className="text-sm text-gray-600 dark:text-gray-400">
                {products.length} / {total} products
              </p>

              <div className="flex gap-3">
                <ClearFilters />
                <CategorySort />
              </div>

            </div>

            <StickyActiveFilters />

            {/* ERROR */}
            {error && (
              <div className="text-center py-20 text-red-500">
                Failed to load products. Try again.
              </div>
            )}

            {/* EMPTY */}
            {!error && products.length === 0 && (
              <EmptyState />
            )}

            {/* GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">

              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}

            </div>

            <MobileFilterDrawer
              brands={filters.brands || []}
              subCategories={filters.subCategories || []}
              sizes={filters.sizes || []}
              colors={filters.colors || []}
              ratings={filters.ratings || []}
              priceRange={filters.priceRange || { minPrice: 0, maxPrice: 0 }}
            />

            {/* PAGINATION */}
            <Pagination
              currentPage={currentPage}
              totalItems={total}
              perPage={12}
              searchParams={sp}
            />

          </div>
        </div>
      </section>
    </div>
  );
}

/* ====================================================== */

function EmptyState() {
  return (
    <div className="text-center py-20">

      <h3 className="text-lg font-semibold text-black dark:text-white">
        No products found
      </h3>

    </div>
  );
}

/* ====================================================== */

function Pagination({
  currentPage,
  totalItems,
  perPage,
  searchParams,
}: {
  currentPage: number;
  totalItems: number;
  perPage: number;
  searchParams: any;
}) {

  const totalPages = Math.ceil(totalItems / perPage);

  if (totalPages <= 1) return null;

  const createQuery = (page: number) => {
    const params = new URLSearchParams(searchParams);

    params.set("page", String(page));

    return `?${params.toString()}`;
  };

  return (
    <div className="mt-10 flex justify-center gap-2">

      {Array.from({ length: totalPages }).map((_, i) => {
        const page = i + 1;

        return (
          <a
            key={page}
            href={createQuery(page)}
            className={`px-3 py-1 border rounded transition ${
              page === currentPage
                ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                : "bg-white dark:bg-zinc-900 text-black dark:text-white border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800"
            }`}
          >
            {page}
          </a>
        );
      })}

    </div>
  );
}

// // ======================================================
// // 📄 app/(public)/products/page.tsx
// // Production SaaS Version
// // ======================================================

// import type { Metadata } from "next";
// import ProductCard from "@/components/ui/product/ProductCard";

// import BrandFilter from "@/components/ui/category/BrandFilter";
// import ColorFilter from "@/components/ui/category/ColorFilter";
// import PriceFilter from "@/components/ui/category/PriceFilter";
// import RatingFilter from "@/components/ui/category/RatingFilter";
// import SizeFilter from "@/components/ui/category/SizeFilter";
// import SubCategoryFilter from "@/components/ui/category/SubCategoryFilter";

// import StickyActiveFilters from "@/components/ui/category/StickyActiveFilters";
// import ClearFilters from "@/components/ui/category/ClearFilters";
// import CategorySort from "@/components/ui/category/CategorySort";

// import { fetchAllProducts } from "@/lib/api";
// import type { Product } from "@/components/ui/product/product.types";

// export const revalidate = 60;

// /* ======================================================
//    TYPES
// ====================================================== */

// type SearchParams = {
//   sort?: string;
//   brand?: string;
//   size?: string;
//   color?: string;
//   rating?: string;
//   minPrice?: string;
//   maxPrice?: string;
//   page?: string;
//   filter?: string; // featured | new | best
// };

// type ProductsPageProps = {
//   searchParams?: Promise<SearchParams>;
// };

// /* ======================================================
//    DYNAMIC SEO
// ====================================================== */

// export async function generateMetadata(
//   { searchParams }: ProductsPageProps
// ): Promise<Metadata> {

//   const sp = (await searchParams) || {};

//   let title = "All Products | RK Fashion House";
//   let description =
//     "Browse premium fashion for men, women and kids at RK Fashion House.";

//   if (sp.filter === "featured") {
//     title = "Featured Products | RK Fashion House";
//   }

//   if (sp.filter === "new") {
//     title = "New Arrivals | RK Fashion House";
//   }

//   if (sp.filter === "best") {
//     title = "Best Sellers | RK Fashion House";
//   }

//   if (sp.brand) {
//     title = `${sp.brand} Products | RK Fashion House`;
//   }

//   return {
//     title,
//     description,
//     openGraph: {
//       title,
//       description,
//       type: "website",
//     },
//   };
// }

// /* ======================================================
//    PAGE
// ====================================================== */

// export default async function ProductsPage({
//   searchParams,
// }: ProductsPageProps) {

//   const sp = (await searchParams) || {};

//   const currentPage = Number(sp.page) || 1;

//   let products: Product[] = [];
//   let total = 0;

//   let filters: any = {
//     brands: [],
//     subCategories: [],
//     sizes: [],
//     colors: [],
//     ratings: [],
//     priceRange: { minPrice: 0, maxPrice: 0 },
//   };

//   try {
//     const data = await fetchAllProducts({
//       ...sp,
//       page: sp.page || "1",
//     });    products = data.products || [];
//     filters = data.filters || filters;
//     total = data.total || products.length;
//   } catch (error) {
//     console.error("Products fetch failed:", error);
//   }

//   /* ================= PAGE TITLE ================= */

//   let pageTitle = "All Products";

//   if (sp.filter === "featured") pageTitle = "Featured Products";
//   if (sp.filter === "new") pageTitle = "New Arrivals";
//   if (sp.filter === "best") pageTitle = "Best Sellers";
//   if (sp.brand) pageTitle = `${sp.brand} Products`;

//   return (
//     <div className="pt-24 bg-gray-50 min-h-screen">

//       {/* ================= HEADER ================= */}
//       <section className="border-b border-gray-200 bg-white">
//         <div className="container mx-auto px-6 py-10">
//           <h1 className="text-3xl font-bold text-gray-900">
//             {pageTitle}
//           </h1>
//           <p className="text-gray-600 mt-2">
//             Showing curated results tailored to your selection.
//           </p>
//         </div>
//       </section>

//       {/* ================= CONTENT ================= */}
//       <section className="container mx-auto px-6 py-16">
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">

//           {/* ================= FILTERS ================= */}
//           <aside className="hidden lg:block border border-gray-200 rounded-xl p-6 h-fit sticky top-28 bg-white">
//             <h3 className="text-lg font-semibold mb-6">
//               Filters
//             </h3>

//             <SubCategoryFilter subCategories={filters.subCategories} />
//             <SizeFilter sizes={filters.sizes} />
//             <ColorFilter colors={filters.colors} />
//             <BrandFilter brands={filters.brands} />
//             <RatingFilter ratings={filters.ratings} />
//             <PriceFilter priceRange={filters.priceRange} />
//           </aside>

//           {/* ================= PRODUCTS ================= */}
//           <div className="lg:col-span-3">

//             {/* TOP BAR */}
//             <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
//               <p className="text-sm text-gray-600">
//                 Showing <b>{products.length}</b> of <b>{total}</b> products
//               </p>

//               <div className="flex items-center gap-4">
//                 <ClearFilters />
//                 <CategorySort />
//               </div>
//             </div>

//             {/* ACTIVE FILTERS */}
//             <StickyActiveFilters />

//             {/* GRID */}
//             {products.length === 0 ? (
//               <EmptyState />
//             ) : (
//               <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
//                 {products.map((p) => (
//                   <ProductCard
//                     key={p._id}
//                     product={p}
//                   />
//                 ))}
//               </div>
//             )}

//             {/* ================= PAGINATION ================= */}
//             {total > 12 && (
//               <Pagination
//                 currentPage={currentPage}
//                 totalItems={total}
//                 perPage={12}
//               />
//             )}

//           </div>
//         </div>
//       </section>

//       {/* ================= TRUST NOTE ================= */}
//       <section className="bg-white border-t">
//         <div className="container mx-auto px-6 py-10 text-center">
//           <p className="text-sm text-gray-600">
//             ✔ Secure Checkout • ✔ 7 Days Return • ✔ Verified Sellers
//           </p>
//         </div>
//       </section>

//     </div>
//   );
// }

// /* ====================================================== */

// function EmptyState() {
//   return (
//     <div className="text-center py-24 bg-white rounded-xl border border-gray-200">
//       <h3 className="text-xl font-semibold mb-2">
//         No products found
//       </h3>
//       <p className="text-gray-600 mb-6">
//         Try adjusting filters or explore other collections.
//       </p>
//     </div>
//   );
// }

// /* ====================================================== */
// /* PAGINATION COMPONENT */
// /* ====================================================== */

// function Pagination({
//   currentPage,
//   totalItems,
//   perPage,
// }: {
//   currentPage: number;
//   totalItems: number;
//   perPage: number;
// }) {

//   const totalPages = Math.ceil(totalItems / perPage);

//   if (totalPages <= 1) return null;

//   return (
//     <div className="mt-16 flex justify-center gap-3">
//       {Array.from({ length: totalPages }).map((_, i) => {
//         const page = i + 1;

//         return (
//           <a
//             key={page}
//             href={`?page=${page}`}
//             className={`px-4 py-2 rounded-lg border text-sm ${
//               currentPage === page
//                 ? "bg-black text-white"
//                 : "bg-white hover:bg-gray-100"
//             }`}
//           >
//             {page}
//           </a>
//         );
//       })}
//     </div>
//   );
// }
