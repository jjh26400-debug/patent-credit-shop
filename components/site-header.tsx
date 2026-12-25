import { Suspense } from "react";
import Link from "next/link";
import { AccountArea, AccountAreaSkeleton } from "@/components/account-area";
import { NAV_ITEMS, SITE_NAME } from "@/lib/site";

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
          <Suspense fallback={<AccountAreaSkeleton />}>
            <AccountArea />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
