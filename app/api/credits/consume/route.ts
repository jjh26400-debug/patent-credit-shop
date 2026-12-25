import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkToolSecret, verifyToolToken } from "@/lib/tool-token";

/**
 * 도구 서버가 서류 1건을 만들 때 호출한다.
 * 같은 documentId로 여러 번 불러도 이용권은 한 번만 차감된다.
 */
export async function POST(request: NextRequest) {
  if (!checkToolSecret(request.headers.get("x-tool-secret"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { token?: unknown; documentId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token : "";
  const documentId = typeof body.documentId === "string" ? body.documentId.slice(0, 200) : "";
  if (!token || !documentId) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const userId = verifyToolToken(token);
  if (!userId) {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }

  const admin = getSupabaseAdmin();
  const { data, error } = await admin.rpc("consume_credit", {
    p_user: userId,
    p_ref: documentId,
  });

  if (error) {
    if (error.message.includes("insufficient_credits")) {
      return NextResponse.json({ error: "insufficient_credits", balance: 0 }, { status: 402 });
    }
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, balance: data ?? 0 });
}
