import { getSupabaseServer } from "@/lib/supabase/server";
import type { SiteSettings } from "@/lib/database.types";

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return data;
}
