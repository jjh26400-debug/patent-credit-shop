import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Card, Faq, SectionTitle } from "@/components/section";
import { PRODUCT_FAQ, REVIEWS, STEPS } from "@/lib/content";
import { discountRate, perCredit, won } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { SITE_NAME } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "이용권을 찾을 수 없습니다" };
  return {
    title: product.name,
    description: `${product.summary} ${won(product.price)}에 특허 서류 ${product.credits}건을 작성할 수 있습니다.`,
  };
}

export default function ProductDetailPage({ params }: Params) {
  // params and the product query are dynamic; stream them inside Suspense so
  // the route still prerenders a static shell (Cache Components).
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
      <div className="grid gap-6 md:grid-cols-[1fr_340px]">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
        <div className="h-80 animate-pulse rounded-2xl border border-line bg-surface" />
      </div>
    </div>
  );
}

async function ProductDetail({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const rate = discountRate(product.price, product.list_price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "KRW",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="경로" className="mb-6 text-sm text-ink-mute">
        <Link href="/products" className="hover:text-brand">
          이용권
        </Link>
        <span className="mx-2" aria-hidden>
          ›
        </span>
        <span className="text-ink-soft">{product.name}</span>
      </nav>

      {/* 구매 영역 */}
      <div className="grid gap-6 md:grid-cols-[1fr_340px] md:items-start">
        <Card>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{product.name}</h1>
          <p className="mt-3 text-lg text-ink-soft">{product.summary}</p>

          <dl className="mt-7 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-ink-mute">작성 가능 건수</dt>
              <dd className="mt-1 font-bold text-ink">특허 서류 {product.credits}건</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-mute">건당 가격</dt>
              <dd className="mt-1 font-bold text-ink">
                {won(perCredit(product.price, product.credits))}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-mute">사용 방법</dt>
              <dd className="mt-1 font-bold text-ink">웹에서 바로 사용</dd>
            </div>
          </dl>
        </Card>

        <Card className="md:sticky md:top-24">
          {rate > 0 ? (
            <p className="flex items-baseline gap-2 text-sm">
              <span className="font-bold text-danger">{rate}% 할인</span>
              <span className="text-ink-mute line-through">{won(product.list_price!)}</span>
            </p>
          ) : null}
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-ink">
            {won(product.price)}
          </p>
          <p className="mt-1 text-sm text-ink-mute">부가세 포함</p>

          <Link
            href={`/checkout?product=${product.slug}`}
            className="mt-5 flex items-center justify-center rounded-xl bg-brand px-4 py-3.5 font-semibold text-white transition-colors hover:bg-brand-strong"
          >
            구매하기
          </Link>
          <p className="mt-3 text-center text-xs text-ink-mute">
            결제 후 바로 사용할 수 있습니다
          </p>

          <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm text-ink-soft">
            <li>· 선행기술 대조 결과 제공</li>
            <li>· 명세서·청구항 자동 작성</li>
            <li>· 작성 중 수정은 추가 차감 없음</li>
            <li>· 미사용 이용권 7일 내 환불</li>
          </ul>
        </Card>
      </div>

      {/* 이용 방법 */}
      <section className="mt-12">
        <SectionTitle>이렇게 사용합니다</SectionTitle>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-8 place-items-center rounded-lg bg-brand-soft font-bold text-brand-strong">
                {i + 1}
              </span>
              <h3 className="mt-4 font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 후기는 실제로 받은 것이 있을 때만 보여 준다. */}
      {REVIEWS.length > 0 ? (
      <section className="mt-12">
        <SectionTitle>이용 후기</SectionTitle>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure key={review.name} className="rounded-2xl border border-line bg-surface p-6">
              <blockquote className="text-ink-soft">&ldquo;{review.body}&rdquo;</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-ink">
                {review.name}
                <span className="ml-2 font-normal text-ink-mute">{review.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      ) : null}

      {/* FAQ */}
      <section className="mt-12">
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <Card className="mt-5 py-2">
          <Faq items={[...PRODUCT_FAQ]} />
        </Card>
      </section>

      {/* 환불 안내 */}
      <section className="mt-12">
        <SectionTitle>환불 안내</SectionTitle>
        <Card className="mt-5 text-sm text-ink-soft">
          <p>
            사용하지 않은 이용권은 구매일로부터 7일 이내에 전액 환불됩니다. 이미 사용한
            이용권은 환불 대상이 아닙니다.
          </p>
          <Link href="/refund" className="mt-3 inline-block font-semibold text-brand">
            환불 정책 전문 보기
          </Link>
        </Card>
      </section>
    </div>
  );
}
