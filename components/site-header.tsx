import Link from "next/link";
import { NAV_ITEMS, SITE_NAME, TOOL_URL } from "@/lib/site";

// TODO(로그인 단계): 로그인하면 "남은 이용권 N건" 알약을 보여주고, 도구 이동은 서명 토큰을 붙인다.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex items-center gap-2 font-bold text-ink">
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-xl bg-brand text-sm text-white"
          >
            특
          </span>
          <span className="text-lg tracking-tight">{SITE_NAME}</span>
        </Link>

        <nav aria-label="주요 메뉴" className="hidden gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand-strong"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={TOOL_URL}
            className="hidden rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:border-brand hover:text-brand sm:inline-flex"
          >
            도구 사용하기
          </a>
          <Link
            href="/products"
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
          >
            이용권 구매
          </Link>
        </div>
      </div>
    </header>
  );
}
