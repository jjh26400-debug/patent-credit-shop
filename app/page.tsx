import { Suspense } from "react";
import Link from "next/link";
import { Card, Faq, SectionTitle } from "@/components/section";
import { ProductCard } from "@/components/product-card";
import { AUDIENCES, PRODUCT_FAQ, STEPS } from "@/lib/content";
import { listProducts } from "@/lib/products";
import { TOOL_URL } from "@/lib/site";

async function PackageRow() {
  const products = await listProducts();
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* 히어로 */}
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-12 text-center md:pt-24">
        <span className="inline-flex rounded-full bg-violet-soft px-3.5 py-1.5 text-sm font-semibold text-violet">
          AI 특허 서류 작성
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink md:text-6xl">
          <span className="kr-block">어려운 특허 서류,</span>{" "}
          <span className="kr-block">쉽고 정확하게</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-ink-soft md:text-xl">
          <span className="kr-block">아이디어만 있으면 됩니다.</span>{" "}
          <span className="kr-block">특허청 양식에 맞는 출원 서류를</span>{" "}
          <span className="kr-block">단계별로 완성해 드립니다.</span>
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/products"
            className="w-full rounded-full bg-brand px-7 py-3.5 font-semibold text-white hover:bg-brand-strong sm:w-auto"
          >
            이용권 보러 가기
          </Link>
          <a
            href={TOOL_URL}
            className="w-full rounded-full border border-line bg-surface px-7 py-3.5 font-semibold text-ink-soft hover:border-brand hover:text-brand sm:w-auto"
          >
            도구 먼저 둘러보기
          </a>
        </div>

        <p className="mt-5 text-sm text-ink-mute">
          이용권 1건 = 특허 서류 1건 · 미사용 이용권 7일 내 환불
        </p>
      </section>

      {/* 이용 방법 */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12">
        <SectionTitle>이렇게 사용합니다</SectionTitle>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-9 place-items-center rounded-xl bg-brand-soft font-bold text-brand-strong">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 고객 유형 */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <SectionTitle>이런 분들이 쓰고 있습니다</SectionTitle>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {AUDIENCES.map((item) => (
            <Card key={item.who}>
              <h3 className="font-bold text-ink">{item.who}</h3>
              <p className="mt-2 text-ink-soft">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 이용권 */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <SectionTitle>이용권</SectionTitle>
          <Link href="/products" className="text-sm font-semibold text-brand">
            전체 보기 →
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-line bg-surface"
                />
              ))}
            </div>
          }
        >
          <PackageRow />
        </Suspense>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-12">
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <Card className="mt-6 py-2">
          <Faq items={[...PRODUCT_FAQ]} />
        </Card>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="rounded-3xl bg-brand px-6 py-14 text-center text-white">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
            <span className="kr-block">오늘 떠오른 아이디어,</span>{" "}
            <span className="kr-block">서류로 남겨 두세요</span>
          </h2>
          <p className="mt-4 text-white/85">
            먼저 출원한 사람이 권리를 가집니다.
          </p>
          <Link
            href="/products"
            className="mt-8 inline-flex rounded-full bg-white px-7 py-3.5 font-bold text-brand-strong hover:bg-brand-soft"
          >
            이용권 구매하기
          </Link>
        </div>
      </section>
    </>
  );
}
