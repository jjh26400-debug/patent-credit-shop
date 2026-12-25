import { getSupabaseServer } from "@/lib/supabase/server";

export async function getCurrentUser() {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** 로그인한 본인의 남은 이용권. 비로그인이면 null. */
export async function getMyCredits(): Promise<number | null> {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase.rpc("my_credit_balance");
  if (error) return 0;
  return data ?? 0;
}

export async function isAdmin(): Promise<boolean> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.rpc("is_admin");
  if (error) return false;
  return data === true;
}
