import { Suspense } from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/settings";
import { SITE_NAME } from "@/lib/site";

// 전자상거래법상 사업자 정보는 사이트에 표시해야 한다.
// 값은 관리자 페이지(/admin)에서 입력하며, 비어 있으면 "—"로 보인다.
async function BusinessInfo() {
  const s = await getSiteSettings();
  const fields: [string, string][] = [
    ["상호", s?.company_name || "—"],
    ["대표자", s?.ceo_name || "—"],
    ["사업자등록번호", s?.business_no || "—"],
    ["통신판매업 신고번호", s?.ecommerce_no || "—"],
    ["주소", s?.address || "—"],
    ["고객센터", [s?.phone, s?.email].filter(Boolean).join(" · ") || "—"],
  ];

  return (
    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
      {fields.map(([label, value]) => (
        <div key={label} className="contents">
          <dt>{label}</dt>
          <dd className="text-ink-soft">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm text-ink-mute md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-semibold text-ink">{SITE_NAME}</p>
          <Suspense
            fallback={<div className="mt-3 h-32 w-64 animate-pulse rounded-xl bg-canvas-tint" />}
          >
            <BusinessInfo />
          </Suspense>
          <p className="mt-4 max-w-md text-xs">
            이 서비스는 특허 출원 서류 초안 작성을 돕습니다. 특허 등록 여부를 보장하지
            않으며, 출원 전 전문가 검토를 권장합니다.
          </p>
        </div>
        <nav aria-label="약관" className="flex gap-4 md:flex-col md:items-end">
          <Link href="/terms" className="hover:text-ink">
            이용약관
          </Link>
          <Link href="/privacy" className="font-semibold text-ink-soft hover:text-ink">
            개인정보처리방침
          </Link>
          <Link href="/refund" className="hover:text-ink">
            환불 정책
          </Link>
        </nav>
      </div>
    </footer>
  );
}
