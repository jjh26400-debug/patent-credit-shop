import { getSupabaseServer } from "@/lib/supabase/server";
import type { Product } from "@/lib/database.types";

export async function listProducts(): Promise<Product[]> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("sort");
  if (error) throw error;
  return data ?? [];
}

export async function getProduct(slug: string): Promise<Product | null> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}
