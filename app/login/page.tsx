import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EmailAuthForm } from "@/components/email-auth-form";
import { KakaoLoginButton } from "@/components/kakao-login-button";
import { Card } from "@/components/section";
import { getCurrentUser } from "@/lib/auth";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "로그인",
  description: `${SITE_NAME} 로그인`,
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

async function LoginBox({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(next && next.startsWith("/") ? next : "/");

  return (
    <Card className="mx-auto max-w-sm">
      <h1 className="text-center text-2xl font-extrabold tracking-tight text-ink">로그인</h1>
      <p className="mt-3 text-center text-sm text-ink-soft">
        <span className="kr-block">로그인하면 구매한 이용권이</span>{" "}
        <span className="kr-block">계정에 쌓입니다.</span>
      </p>

      {error ? (
        <p className="mt-5 rounded-xl text-center bg-warn-soft px-4 py-3 text-sm text-warn">
          로그인에 실패했습니다. 다시 시도해 주세요.
        </p>
      ) : null}

      <div className="mt-6">
        <EmailAuthForm next={next} />
      </div>

      <div className="my-6 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-semibold text-ink-mute">또는</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <KakaoLoginButton next={next} />

      <p className="mt-5 text-center text-xs text-ink-mute">
        로그인하면 이용약관과 개인정보처리방침에 동의하는 것으로 봅니다.
      </p>
    </Card>
  );
}

export default function LoginPage(props: Props) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <Suspense
        fallback={<div className="mx-auto h-72 max-w-sm animate-pulse rounded-2xl border border-line bg-surface" />}
      >
        <LoginBox {...props} />
      </Suspense>
    </div>
  );
}
