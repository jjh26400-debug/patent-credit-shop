import { getSupabaseAdmin } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/admin/settings-form";

export async function AdminSettings() {
  const admin = getSupabaseAdmin();
  const { data } = await admin.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return <SettingsForm settings={data ?? null} />;
}
