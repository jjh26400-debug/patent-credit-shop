import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { listProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "이용권",
  description:
    "특허 서류를 1건씩 또는 패키지로 구매하세요. 여러 건을 함께 사면 건당 가격이 내려갑니다.",
};

async function ProductGrid() {
  const products = await listProducts();

  if (products.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-surface p-10 text-center text-ink-mute">
        판매 중인 이용권이 없습니다.
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl border border-line bg-surface" />
      ))}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">이용권</h1>
        <p className="mx-auto mt-3 max-w-lg text-ink-soft">
          <span className="kr-block">이용권 1건으로 특허 서류 1건을</span>{" "}
          <span className="kr-block">끝까지 작성할 수 있습니다.</span>
        </p>
      </header>

      <Suspense fallback={<GridSkeleton />}>
        <ProductGrid />
      </Suspense>
    </div>
  );
}
