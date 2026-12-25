"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { cancelPayment } from "@/lib/toss";

export type ActionResult = { ok: boolean; message: string };

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("관리자만 할 수 있습니다.");
}

function toInt(value: FormDataEntryValue | null) {
  const n = Number(String(value ?? "").replace(/[^0-9]/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

export async function updateProduct(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, message: "권한이 없습니다." };
  }

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const price = toInt(formData.get("price"));
  const credits = toInt(formData.get("credits"));
  const active = formData.get("active") === "on";

  if (
    !id ||
    !name ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(credits) ||
    credits < 1
  ) {
    return { ok: false, message: "입력값을 확인해 주세요." };
  }

  const admin = getSupabaseAdmin();
  const { error } = await admin
    .from("products")
    .update({ name, summary, price, credits, active, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { ok: false, message: "저장하지 못했습니다." };

  revalidatePath("/", "layout");
  return { ok: true, message: "저장했습니다." };
}

export async function updateSettings(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, message: "권한이 없습니다." };
  }

  const fields = [
    "company_name",
    "ceo_name",
    "business_no",
    "ecommerce_no",
    "address",
    "phone",
    "email",
    "privacy_officer",
  ] as const;

  const patch: Record<string, string> = {};
  for (const key of fields) patch[key] = String(formData.get(key) ?? "").trim().slice(0, 200);

  const admin = getSupabaseAdmin();
  const { error } = await admin
    .from("site_settings")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", 1);

  if (error) return { ok: false, message: "저장하지 못했습니다." };

  revalidatePath("/", "layout");
  return { ok: true, message: "저장했습니다." };
}

/** 결제 취소 후 이용권을 회수한다. 토스 취소가 성공한 뒤에만 장부를 건드린다. */
export async function refundOrder(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, message: "권한이 없습니다." };
  }

  const orderId = String(formData.get("order_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim() || "고객 요청";
  if (!orderId) return { ok: false, message: "주문을 찾을 수 없습니다." };

  const admin = getSupabaseAdmin();
  const { data: order } = await admin
    .from("orders")
    .select("id, status, payment_key, order_no")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return { ok: false, message: "주문을 찾을 수 없습니다." };
  if (order.status !== "paid")
    return { ok: false, message: "결제 완료된 주문만 환불할 수 있습니다." };
  if (!order.payment_key)
    return { ok: false, message: "결제 정보가 없어 환불할 수 없습니다." };

  try {
    await cancelPayment({ paymentKey: order.payment_key, reason });
  } catch (e) {
    const message = e instanceof Error ? e.message : "결제 취소에 실패했습니다.";
    return { ok: false, message };
  }

  const { data: clawed, error } = await admin.rpc("refund_order", { p_order_id: order.id });
  if (error) {
    return {
      ok: false,
      message: "결제는 취소되었지만 이용권 회수에 실패했습니다. 장부를 확인해 주세요.",
    };
  }

  revalidatePath("/admin");
  return { ok: true, message: `환불 완료. 이용권 ${clawed ?? 0}건을 회수했습니다.` };
}
