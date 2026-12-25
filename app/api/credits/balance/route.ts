import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkToolSecret, verifyToolToken } from "@/lib/tool-token";

/** 도구 서버가 남은 이용권을 확인한다. */
export async function GET(request: NextRequest) {
  if (!checkToolSecret(request.headers.get("x-tool-secret"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const token = new URL(request.url).searchParams.get("token") ?? "";
  const userId = token ? verifyToolToken(token) : null;
  if (!userId) {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }

  const admin = getSupabaseAdmin();
  const { data, error } = await admin.rpc("credit_balance", { p_user: userId });
  if (error) {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, balance: data ?? 0 });
}
