const TOSS_API = "https://api.tosspayments.com/v1";

function authHeader() {
  const secret = process.env.TOSS_SECRET_KEY;
  if (!secret) throw new Error("TOSS_SECRET_KEY가 설정되지 않았습니다.");
  // Toss uses HTTP Basic with the secret key as the username and an empty password.
  return `Basic ${Buffer.from(`${secret}:`).toString("base64")}`;
}

export type TossPayment = {
  paymentKey: string;
  orderId: string;
  status: string;
  totalAmount: number;
  method?: string;
  approvedAt?: string;
};

export type TossError = { code: string; message: string };

async function call(path: string, body: unknown, idempotencyKey?: string) {
  const res = await fetch(`${TOSS_API}${path}`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as TossPayment & Partial<TossError>;
  if (!res.ok) {
    throw Object.assign(new Error(json.message ?? "결제 처리에 실패했습니다."), {
      code: json.code ?? "UNKNOWN",
    });
  }
  return json;
}

/** 결제 승인. 금액은 서버가 저장한 주문 금액으로 보낸다. */
export function confirmPayment(args: {
  paymentKey: string;
  orderId: string;
  amount: number;
}) {
  return call("/payments/confirm", args, args.orderId);
}

export function cancelPayment(args: { paymentKey: string; reason: string }) {
  return call(`/payments/${encodeURIComponent(args.paymentKey)}/cancel`, {
    cancelReason: args.reason,
  });
}
