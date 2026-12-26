import Link from "next/link";
import type { Product } from "@/lib/database.types";
import { discountRate, perCredit, won } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const rate = discountRate(product.price, product.list_price);

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(20,26,46,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(61,90,241,0.10)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-ink">{product.name}</h3>
        {product.badge ? (
          <span className="shrink-0 rounded-full bg-violet-soft px-2.5 py-1 text-xs font-semibold text-violet">
            {product.badge}
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-sm text-ink-soft">{product.summary}</p>

      <div className="mt-5">
        {rate > 0 ? (
          <p className="flex items-baseline gap-2 text-sm">
            <span className="font-semibold text-danger">{rate}%</span>
            <span className="text-ink-mute line-through">{won(product.list_price!)}</span>
          </p>
        ) : null}
        <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
          {won(product.price)}
        </p>
        <p className="mt-1 text-sm text-ink-mute">
          서류 {product.credits}건 · 건당 {won(perCredit(product.price, product.credits))}
        </p>
      </div>

      <Link
        href={`/products/${product.slug}`}
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-brand-soft px-4 py-3 font-semibold text-brand-strong transition-colors hover:bg-brand hover:text-white"
      >
        {/* 카드가 여럿일 때 "자세히 보기"만으로는 어느 상품인지 알 수 없어
            상품명을 화면에서만 숨겨 함께 읽히게 한다. */}
        <span className="sr-only">{product.name} </span>
        자세히 보기
      </Link>
    </article>
  );
}
