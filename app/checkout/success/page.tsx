import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/section";
import { won } from "@/lib/format";
import { TOOL_URL } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { confirmPayment } from "@/lib/toss";

export const metadata: Metadata = {
  title: "결제 완료",
  robots: { index: false },
};

type Props = {
  searchParams: Promise<{ paymentKey?: string; orderId?: string; amount?: string }>;
};

type Result =
  | { ok: true; orderNo: string; amount: number; credits: number; balance: number }
  | { ok: false; message: string };

async function confirm(params: {
  paymentKey?: string;
  orderId?: string;
  amount?: string;
}): Promise<Result> {
  const { paymentKey, orderId, amount } = params;
  if (!paymentKey || !orderId || !amount) {
    return { ok: false, message: "결제 정보가 올바르지 않습니다." };
  }

  const admin = getSupabaseAdmin();

  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("order_no", orderId)
    .maybeSingle();

  if (!order) return { ok: false, message: "주문을 찾을 수 없습니다." };

  // 결제창이 돌려준 금액이 서버가 저장한 주문 금액과 다르면 승인하지 않는다.
  if (Number(amount) !== order.amount) {
    return { ok: false, message: "결제 금액이 주문 금액과 다릅니다." };
  }

  if (order.status === "paid") {
    const { data: balance } = await admin.rpc("credit_balance", { p_user: order.user_id });
    return {
      ok: true,
      orderNo: order.order_no,
      amount: order.amount,
      credits: order.credits,
      balance: balance ?? 0,
    };
  }

  try {
    const payment = await confirmPayment({
      paymentKey,
      orderId,
      amount: order.amount,
    });

    // 승인된 뒤에만 이용권을 지급한다. 같은 주문을 두 번 호출해도 한 번만 지급된다.
    const { error } = await admin.rpc("complete_order", {
      p_order_no: orderId,
      p_payment_key: payment.paymentKey,
      p_method: payment.method ?? "",
      p_approved_at: payment.approvedAt ?? new Date().toISOString(),
    });
    if (error) {
      return {
        ok: false,
        message:
          "결제는 되었지만 이용권 지급에 실패했습니다. 고객센터로 주문번호를 알려 주세요.",
      };
    }

    const { data: balance } = await admin.rpc("credit_balance", { p_user: order.user_id });
    return {
      ok: true,
      orderNo: order.order_no,
      amount: order.amount,
      credits: order.credits,
      balance: balance ?? 0,
    };
  } catch (e) {
    await admin.from("orders").update({ status: "failed" }).eq("id", order.id);
    const message = e instanceof Error ? e.message : "결제 승인에 실패했습니다.";
    return { ok: false, message };
  }
}

async function SuccessBody({ searchParams }: Props) {
  const result = await confirm(await searchParams);

  if (!result.ok) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <p className="text-3xl" aria-hidden>
          ⚠️
        </p>
        <h1 className="mt-4 text-2xl font-extrabold text-ink">결제를 마치지 못했습니다</h1>
        <p className="mt-3 text-ink-soft">{result.message}</p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-strong"
        >
          이용권 다시 보기
        </Link>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-md text-center">
      <p className="text-3xl" aria-hidden>
        🎉
      </p>
      <h1 className="mt-4 text-2xl font-extrabold text-ink">결제가 완료되었습니다</h1>
      <p className="mt-3 text-ink-soft">
        이용권 {result.credits}건이 계정에 들어갔습니다.
      </p>

      <dl className="mt-6 space-y-2 border-t border-line pt-5 text-left text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">주문번호</dt>
          <dd className="font-mono text-ink">{result.orderNo}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">결제 금액</dt>
          <dd className="text-ink">{won(result.amount)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">남은 이용권</dt>
          <dd className="font-semibold text-brand-strong">{result.balance}건</dd>
        </div>
      </dl>

      <a
        href={TOOL_URL}
        className="mt-6 flex items-center justify-center rounded-xl bg-brand px-5 py-3.5 font-semibold text-white hover:bg-brand-strong"
      >
        서류 작성 시작하기
      </a>
    </Card>
  );
}

export default function SuccessPage(props: Props) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <Suspense
        fallback={
          <Card className="mx-auto max-w-md text-center">
            <p className="text-ink-soft">결제를 확인하고 있습니다…</p>
          </Card>
        }
      >
        <SuccessBody {...props} />
      </Suspense>
    </div>
  );
}
