import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "@/lib/constants";
import type { Category, Product, StoreSettings } from "@/lib/types";

export function useSettings(): StoreSettings {
  const q = useQuery({ queryKey: ["settings"], queryFn: () => apiGet<StoreSettings>("/settings"), staleTime: 5 * 60_000 });
  return (!q.isError && q.data) || DEFAULT_SETTINGS;
}

export function useCategories(): { categories: Category[]; isLoading: boolean } {
  const q = useQuery({ queryKey: ["categories"], queryFn: () => apiGet<Category[]>("/categories"), staleTime: 5 * 60_000 });
  return { categories: (!q.isError && q.data) || DEFAULT_CATEGORIES, isLoading: q.isLoading };
}

export interface ProductFilters {
  q?: string;
  category?: string;
  subcategory?: string;
  type?: "" | "rx" | "otc";
  featured?: boolean;
  popular?: boolean;
  in_stock?: boolean;
  sort?: "name" | "newest";
  limit?: number;
}

export function productsPath(f: ProductFilters): string {
  const p = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== false) p.set(k, String(v));
  });
  const s = p.toString();
  return s ? `/products?${s}` : "/products";
}

export function useProducts(f: ProductFilters, enabled = true) {
  return useQuery({
    queryKey: ["products", f],
    queryFn: () => apiGet<Product[]>(productsPath(f)),
    enabled,
    staleTime: 60_000,
  });
}
