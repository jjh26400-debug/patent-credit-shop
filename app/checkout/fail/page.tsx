import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/section";

export const metadata: Metadata = {
  title: "결제 실패",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ message?: string; code?: string }> };

async function FailBody({ searchParams }: Props) {
  const { message, code } = await searchParams;

  return (
    <Card className="mx-auto max-w-md text-center">
      <p className="text-3xl" aria-hidden>
        😢
      </p>
      <h1 className="mt-4 text-2xl font-extrabold text-ink">결제가 취소되었습니다</h1>
      <p className="mt-3 text-ink-soft">
        {message ?? "결제가 완료되지 않았습니다. 다시 시도해 주세요."}
      </p>
      {code ? <p className="mt-2 text-xs text-ink-mute">오류 코드: {code}</p> : null}
      <p className="mt-3 text-sm text-ink-mute">결제된 금액은 없습니다.</p>

      <Link
        href="/products"
        className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-strong"
      >
        이용권 다시 보기
      </Link>
    </Card>
  );
}

export default function FailPage(props: Props) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <Suspense fallback={<div className="mx-auto h-64 max-w-md animate-pulse rounded-2xl bg-surface" />}>
        <FailBody {...props} />
      </Suspense>
    </div>
  );
}
