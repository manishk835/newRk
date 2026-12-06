"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProductForm from "../../components/ProductForm";
import { getProductById } from "../../services/product.service";

export default function EditSellerProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getProductById(params.id).then((data:any) => {
      if (active) setProduct(data?.product || data);
    }).catch((e:any) => {
      if (active) setError(e?.message || "Could not load this product");
    });
    return () => { active = false; };
  }, [params.id]);
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!product) return <div className="p-8 text-gray-500">Loading product…</div>;
  return <div className="max-w-7xl mx-auto space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-gray-950 dark:text-white">Edit product</h1><p className="text-sm text-gray-500">Changes are submitted for marketplace approval before republication.</p></div><button onClick={()=>router.push("/seller/products")} className="rounded-xl border px-4 py-2 text-sm">Back to products</button></div><ProductForm initialData={product} isEdit /></div>;
}
