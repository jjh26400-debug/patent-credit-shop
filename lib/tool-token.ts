import { createHmac, timingSafeEqual } from "node:crypto";

const TTL_SECONDS = 300; // 5분

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** 도구로 보낼 짧은 수명의 사용자 토큰. 형식: <userId>.<expiry>.<signature> */
export function createToolToken(userId: string) {
  const secret = process.env.TOOL_TOKEN_SIGNING_SECRET;
  if (!secret) throw new Error("TOOL_TOKEN_SIGNING_SECRET가 설정되지 않았습니다.");
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const payload = `${userId}.${exp}`;
  return `${payload}.${sign(payload, secret)}`;
}

/** 토큰을 검증하고 사용자 ID를 돌려준다. 위조·만료면 null. */
export function verifyToolToken(token: string): string | null {
  const secret = process.env.TOOL_TOKEN_SIGNING_SECRET;
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expRaw, signature] = parts;

  const expected = sign(`${userId}.${expRaw}`, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now()) return null;

  return userId;
}

/** 도구 서버가 보낸 공유 비밀키를 확인한다. */
export function checkToolSecret(header: string | null): boolean {
  const secret = process.env.TOOL_API_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
