import { apiFetch } from "@/lib/api/client";

export type Product = {
  _id?: string;
  name: string;
  title?: string;
  description: string;
  shortDescription?: string;
  category: string;
  subCategory: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  brand?: string;
  images: { url: string; public_id: string; alt?: string }[];
  thumbnail?: string;
  variants: { name: string; attributes: Record<string, string>; stock: number; sku: string; priceOverride?: number }[];
  attributes?: Record<string, unknown>;
};

export const createProduct = (data: Product) =>
  apiFetch("/products/seller/create", { method: "POST", body: JSON.stringify(data) });

export const getMyProducts = async () => {
  const data = await apiFetch("/seller/products");
  return { products: Array.isArray(data) ? data : data.items || data.products || [] };
};

export const getProductById = (id: string) =>
  apiFetch(`/seller/products/${id}`);

export const updateProduct = (id: string, data: Product) =>
  apiFetch(`/seller/products/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteProduct = (id: string) =>
  apiFetch(`/seller/products/${id}`, { method: "DELETE" });
