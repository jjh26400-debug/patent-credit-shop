import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { TOOL_URL } from "@/lib/site";
import { createToolToken } from "@/lib/tool-token";

/** "도구 사용하기": 로그인한 사용자에게 짧은 수명 토큰을 붙여 도구로 보낸다. */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login?next=/go/tool", request.url));
  }

  let token: string;
  try {
    token = createToolToken(user.id);
  } catch {
    // 서명 키가 없으면 토큰 없이 도구로 보낸다.
    return NextResponse.redirect(TOOL_URL);
  }

  const target = new URL(TOOL_URL);
  target.searchParams.set("token", token);
  return NextResponse.redirect(target.toString());
}
