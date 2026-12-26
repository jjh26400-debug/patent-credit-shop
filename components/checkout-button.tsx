"use client";

import { useState } from "react";
import { loadTossPayments } from "@tosspayments/payment-sdk";
import { PREPARING } from "@/lib/site";

type Props = {
  slug: string;
  amount: number;
  defaultEmail: string;
  customerName: string;
};

export function CheckoutButton({ slug, amount, defaultEmail, customerName }: Props) {
  const [email, setEmail] = useState(defaultEmail);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;

  async function pay() {
    setError(null);

    if (!clientKey) {
      setError("결제 설정이 아직 완료되지 않았습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }
    setBusy(true);
    try {
      // 주문은 서버가 만든다. 금액도 서버가 정한 값을 그대로 쓴다.
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, email }),
      });
      const order = await res.json();
      if (!res.ok) {
        setError(order.error ?? "주문을 만들지 못했습니다.");
        setBusy(false);
        return;
      }

      const toss = await loadTossPayments(clientKey);
      await toss.requestPayment("카드", {
        amount: order.amount,
        orderId: order.orderNo,
        orderName: order.orderName,
        customerName,
        customerEmail: email || undefined,
        successUrl: `${window.location.origin}/checkout/success`,
        failUrl: `${window.location.origin}/checkout/fail`,
      });
      // 결제창으로 이동하므로 여기 아래는 보통 실행되지 않는다.
    } catch (e) {
      const message = e instanceof Error ? e.message : "결제를 시작하지 못했습니다.";
      setError(message);
      setBusy(false);
    }
  }

  if (PREPARING) {
    return (
      <div className="rounded-xl border border-line bg-canvas px-5 py-6 text-center">
        <p className="font-semibold text-ink">아직 판매를 시작하지 않았습니다</p>
        <p className="kr-block mt-2 text-sm text-ink-soft">
          준비가 끝나면 이 자리에서 바로 구매하실 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium text-ink-soft" htmlFor="buyer-email">
        이메일 (영수증을 받을 주소)
      </label>
      <input
        id="buyer-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="name@example.com"
        className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink outline-none focus:border-brand"
      />

      <label className="mt-5 flex items-start gap-3 text-sm text-ink-soft">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 size-4 accent-[var(--brand)]"
        />
        <span>
          주문 내용을 확인했으며, 이용약관·개인정보처리방침과 환불 정책에 동의합니다.
          (필수)
        </span>
      </label>

      <button
        type="button"
        onClick={pay}
        disabled={!agreed || busy}
        className="mt-5 w-full rounded-xl bg-brand px-4 py-4 text-lg font-bold text-white transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-ink-mute"
      >
        {busy ? "결제창을 여는 중…" : `${amount.toLocaleString("ko-KR")}원 결제하기`}
      </button>

      {error ? (
        <p role="alert" className="mt-3 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">
          {error}
        </p>
      ) : null}
    </div>
  );
}
