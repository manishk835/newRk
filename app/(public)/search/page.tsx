// app/search/page.tsx

import ProductCard from "@/components/ui/product/ProductCard";
import Link from "next/link";
import { Product } from "@/components/ui/product/product.types";
import { searchProductsPage } from "@/lib/api";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: SearchPageProps) {

  const { q, page: pageParam } = await searchParams;
  const query = q?.trim() || "";
  const page = Math.max(1, Number(pageParam) || 1);
  const result = query ? await searchProductsPage(query, page) : { products: [] as Product[], total: 0, pagination: { page: 1, limit: 24, totalPages: 0 } };
  const products = result.products;

  return (
    <div className="container mx-auto px-4 pt-28 pb-12 min-h-screen bg-white dark:bg-black transition-colors duration-300">

      <h1 className="text-2xl font-bold text-black dark:text-white mb-4">
        Search Results
      </h1>

      {!query ? (

        <p className="text-gray-600 dark:text-gray-400">
          Please enter a search term.
        </p>

      ) : products.length === 0 ? (

        <p className="text-gray-600 dark:text-gray-400">
          No results found for{" "}
          <b className="text-black dark:text-white">
            "{query}"
          </b>
        </p>

      ) : (
        <>

          <p className="mb-4 text-gray-600 dark:text-gray-400">
            Showing{" "}
            <b className="text-black dark:text-white">
              {result.total}
            </b>{" "}
            results for{" "}
            <b className="text-black dark:text-white">
              "{query}"
            </b>
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}

          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Search result pages" className="mt-10 flex flex-wrap justify-center gap-2">
              {Array.from({ length: result.pagination.totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <Link key={pageNumber} href={"/search?q=" + encodeURIComponent(query) + "&page=" + pageNumber} aria-current={pageNumber === page ? "page" : undefined} className={pageNumber === page ? "min-w-9 border border-[#282621] bg-[#282621] px-3 py-2 text-center text-xs text-white" : "min-w-9 border border-[#ded8ce] bg-white px-3 py-2 text-center text-xs text-[#5f5a51]"}>{pageNumber}</Link>
              ))}
            </nav>
          )}
        </>
      )}

    </div>
  );
}

// // app/search/page.tsx

// import ProductCard from "@/components/product/ProductCard";
// import { Product } from "@/components/product/product.types";

// type SearchPageProps = {
//   searchParams: Promise<{
//     q?: string;
//   }>;
// };

// async function searchProducts(query: string): Promise<Product[]> {
//   const res = await fetch(
//     `${process.env.NEXT_PUBLIC_API_URL}/api/admin/products/search?q=${encodeURIComponent(query)}`,
//     { cache: "no-store" }
//   );
//   if (!res.ok) return [];
//   return res.json();
// }

// export default async function SearchPage({
//   searchParams,
// }: SearchPageProps) {
//   const { q } = await searchParams;
//   const query = q?.trim() || "";

//   const products = query ? await searchProducts(query) : [];

//   return (
//     <div className="container mx-auto px-4 pt-28 pb-12">
//       <h1 className="text-2xl font-bold mb-4">Search Results</h1>

//       {!query ? (
//         <p>Please enter a search term.</p>
//       ) : products.length === 0 ? (
//         <p>
//           No results found for <b>"{query}"</b>
//         </p>
//       ) : (
//         <>
//           <p className="mb-4 text-gray-600">
//             Showing results for <b>"{query}"</b>
//           </p>

//           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
//             {products.map((product) => (
//               <ProductCard key={product._id} product={product} />
//             ))}
//           </div>
//         </>
//       )}
//     </div>
//   );
// }