import "server-only";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const LIMITS = {
  perMinute: 5,
  perDay: 30,
  sitePerDay: 300,
} as const;

/**
 * IP 는 원본을 저장하지 않는다. 소금 친 해시만 남겨서 호출 제한에만 쓴다.
 * 소금이 없으면 고정 문자열을 쓰되, 그때도 원본 IP 는 저장되지 않는다.
 */
export function hashIp(ip: string): string {
  const salt = process.env.CHAT_IP_SALT ?? "patent-credit-shop";
  return createHash("sha256").update(`${salt}:${ip}`).digest("base64url").slice(0, 32);
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "unknown";
}

export type LimitResult = { ok: true } | { ok: false; message: string };

/** 제한에 걸리면 모델을 아예 부르지 않는다. */
export async function checkRateLimit(ipHash: string): Promise<LimitResult> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("chat_usage", { p_ip_hash: ipHash });

  if (error || !data) {
    // 사용량을 못 세면 막는다. 세지 못한 채로 열어 두면 비용이 샐 수 있다.
    return { ok: false, message: "지금은 상담을 열 수 없습니다. 잠시 후 다시 시도해 주세요." };
  }

  const usage = Array.isArray(data) ? data[0] : data;
  if (!usage) return { ok: true };

  if (usage.site_per_day >= LIMITS.sitePerDay) {
    return {
      ok: false,
      message: "오늘은 상담 이용이 많아 잠시 쉬고 있습니다. 내일 다시 이용해 주세요.",
    };
  }
  if (usage.per_day >= LIMITS.perDay) {
    return {
      ok: false,
      message: `하루에 ${LIMITS.perDay}번까지 질문하실 수 있습니다. 내일 다시 이용해 주세요.`,
    };
  }
  if (usage.per_minute >= LIMITS.perMinute) {
    return { ok: false, message: "질문이 너무 빠릅니다. 잠시 후 다시 보내 주세요." };
  }
  return { ok: true };
}
