import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

// TODO(관리자 단계): 사업자 정보는 site_settings 테이블에서 읽어 온다. 전자상거래법상 필수 표시 항목.
const BUSINESS_FIELDS = [
  ["상호", "—"],
  ["대표자", "—"],
  ["사업자등록번호", "—"],
  ["통신판매업 신고번호", "—"],
  ["주소", "—"],
  ["고객센터", "—"],
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm text-ink-mute md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-semibold text-ink">{SITE_NAME}</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            {BUSINESS_FIELDS.map(([label, value]) => (
              <div key={label} className="contents">
                <dt>{label}</dt>
                <dd className="text-ink-soft">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <nav aria-label="약관" className="flex gap-4 md:flex-col md:items-end">
          <Link href="/terms" className="hover:text-ink">이용약관</Link>
          <Link href="/privacy" className="font-semibold text-ink-soft hover:text-ink">
            개인정보처리방침
          </Link>
          <Link href="/refund" className="hover:text-ink">환불 정책</Link>
        </nav>
      </div>
    </footer>
  );
}
