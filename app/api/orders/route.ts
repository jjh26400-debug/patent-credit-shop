import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

/**
 * 결제창을 열기 전에 주문을 만든다.
 * 금액·건수는 전부 DB의 상품 정보에서 가져온다. 클라이언트가 보낸 금액은 쓰지 않는다.
 */
export async function POST(request: NextRequest) {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let payload: { slug?: unknown; email?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const slug = typeof payload.slug === "string" ? payload.slug : "";
  if (!/^[a-z0-9-]{1,64}$/.test(slug)) {
    return NextResponse.json({ error: "상품을 찾을 수 없습니다." }, { status: 400 });
  }
  const email =
    typeof payload.email === "string" && payload.email.length <= 254
      ? payload.email
      : null;

  const { data: product } = await supabase
    .from("products")
    .select("id, name, credits, price")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "판매 중인 상품이 아닙니다." }, { status: 404 });
  }

  // Toss orderId: 6~64자. 추측할 수 없게 랜덤으로 만든다.
  const orderNo = `ORD${Date.now().toString(36).toUpperCase()}${randomUUID().slice(0, 8).toUpperCase()}`;

  const admin = getSupabaseAdmin();
  const { error } = await admin.from("orders").insert({
    order_no: orderNo,
    user_id: user.id,
    product_id: product.id,
    product_name: product.name,
    credits: product.credits,
    amount: product.price,
    buyer_email: email ?? user.email ?? null,
  });

  if (error) {
    return NextResponse.json({ error: "주문을 만들지 못했습니다." }, { status: 500 });
  }

  return NextResponse.json({
    orderNo,
    amount: product.price,
    orderName: product.name,
    customerEmail: email ?? user.email ?? undefined,
  });
}
