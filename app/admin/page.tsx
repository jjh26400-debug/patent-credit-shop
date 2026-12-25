import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminProducts } from "@/components/admin/admin-products";
import { AdminOrders } from "@/components/admin/admin-orders";
import { AdminSettings } from "@/components/admin/admin-settings";
import { SectionTitle } from "@/components/section";
import { getCurrentUser, isAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

async function AdminBody() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!(await isAdmin())) {
    return (
      <p className="rounded-2xl border border-line bg-surface p-10 text-center text-ink-soft">
        관리자만 볼 수 있는 페이지입니다.
      </p>
    );
  }

  return (
    <div className="space-y-12">
      <section>
        <SectionTitle>상품·가격</SectionTitle>
        <div className="mt-5">
          <AdminProducts />
        </div>
      </section>

      <section>
        <SectionTitle>주문</SectionTitle>
        <div className="mt-5">
          <AdminOrders />
        </div>
      </section>

      <section>
        <SectionTitle>사업자 정보</SectionTitle>
        <p className="mt-1 text-sm text-ink-mute">
          여기에 입력한 내용이 사이트 하단에 표시됩니다. 전자상거래법상 필수 항목입니다.
        </p>
        <div className="mt-5">
          <AdminSettings />
        </div>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-ink">관리자</h1>
      <Suspense
        fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-surface" />}
      >
        <AdminBody />
      </Suspense>
    </div>
  );
}
