import Link from "next/link";
import { getCurrentUser, getMyCredits } from "@/lib/auth";
import { TOOL_URL } from "@/lib/site";

/** 헤더 우측: 로그인 상태면 남은 이용권 알약, 아니면 로그인 버튼. */
export async function AccountArea() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <a
          href={TOOL_URL}
          className="hidden rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:border-brand hover:text-brand sm:inline-flex"
        >
          도구 사용하기
        </a>
        <Link
          href="/login"
          className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
        >
          로그인
        </Link>
      </>
    );
  }

  const credits = (await getMyCredits()) ?? 0;
  const name =
    (user.user_metadata?.name as string | undefined) ??
    (user.user_metadata?.full_name as string | undefined) ??
    "회원";

  return (
    <>
      <div className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pr-2 pl-4 text-sm">
        <span className="hidden font-medium text-ink-soft sm:inline">{name}</span>
        <span aria-hidden className="hidden text-line sm:inline">
          |
        </span>
        <span className="font-semibold text-brand-strong">이용권 {credits}건</span>
      </div>
      <a
        href={TOOL_URL}
        className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
      >
        도구 사용하기
      </a>
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          className="rounded-full px-2 py-2 text-sm text-ink-mute hover:text-ink"
        >
          로그아웃
        </button>
      </form>
    </>
  );
}

export function AccountAreaSkeleton() {
  return <div className="h-9 w-40 animate-pulse rounded-full bg-canvas-tint" />;
}
