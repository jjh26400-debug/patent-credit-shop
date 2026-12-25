import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckoutButton } from "@/components/checkout-button";
import { Card } from "@/components/section";
import { getCurrentUser } from "@/lib/auth";
import { won } from "@/lib/format";
import { getProduct } from "@/lib/products";

export const metadata: Metadata = {
  title: "결제",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ product?: string }> };

async function CheckoutBody({ searchParams }: Props) {
  const { product: slug } = await searchParams;
  if (!slug) redirect("/products");

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/checkout?product=${slug}`)}`);
  }

  const product = await getProduct(slug);
  if (!product) notFound();

  const customerName =
    (user.user_metadata?.name as string | undefined) ??
    (user.user_metadata?.full_name as string | undefined) ??
    "구매자";

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_380px] md:items-start">
      <Card>
        <h2 className="text-lg font-bold text-ink">주문 내용</h2>
        <div className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-5">
          <div>
            <p className="font-semibold text-ink">{product.name}</p>
            <p className="mt-1 text-sm text-ink-soft">{product.summary}</p>
            <p className="mt-2 text-sm text-ink-mute">특허 서류 {product.credits}건</p>
          </div>
          <p className="shrink-0 font-bold text-ink">{won(product.price)}</p>
        </div>

        <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">상품 금액</dt>
            <dd className="text-ink">{won(product.price)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">할인</dt>
            <dd className="text-ink">0원</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
            <dt className="text-ink">총 결제 금액</dt>
            <dd className="text-brand-strong">{won(product.price)}</dd>
          </div>
        </dl>

        <p className="mt-5 rounded-xl bg-canvas-tint px-4 py-3 text-sm text-ink-soft">
          결제가 끝나면 이용권이 계정에 바로 들어갑니다. 상단의 <b>도구 사용하기</b>를
          눌러 서류 작성을 시작하세요.
        </p>
      </Card>

      <Card className="md:sticky md:top-24">
        <h2 className="text-lg font-bold text-ink">결제</h2>
        <p className="mt-1 text-sm text-ink-mute">카드 결제</p>
        <div className="mt-5 border-t border-line pt-5">
          <CheckoutButton
            slug={product.slug}
            amount={product.price}
            defaultEmail={user.email ?? ""}
            customerName={customerName}
          />
        </div>
        <p className="mt-4 text-center text-xs text-ink-mute">
          <Link href="/refund" className="underline">
            환불 정책
          </Link>
          을 확인하세요.
        </p>
      </Card>
    </div>
  );
}

export default function CheckoutPage(props: Props) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-ink">주문·결제</h1>
      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-[1fr_380px]">
            <div className="h-72 animate-pulse rounded-2xl border border-line bg-surface" />
            <div className="h-72 animate-pulse rounded-2xl border border-line bg-surface" />
          </div>
        }
      >
        <CheckoutBody {...props} />
      </Suspense>
    </div>
  );
}
