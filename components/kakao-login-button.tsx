"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

export function KakaoLoginButton({ next }: { next?: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setFailed(null);
    const supabase = getSupabaseBrowser();
    const target = next && next.startsWith("/") ? next : "/";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(target)}`,
      },
    });
    if (error) {
      const notConfigured =
        error.message.toLowerCase().includes("provider is not enabled") ||
        error.message.toLowerCase().includes("unsupported provider");
      setFailed(
        notConfigured
          ? "카카오 로그인은 아직 준비 중입니다. 위의 이메일로 가입해 주세요."
          : "로그인을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      );
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={signIn}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FEE500] px-4 py-3.5 font-bold text-[#191600] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M12 3C6.99 3 3 6.2 3 10.14c0 2.5 1.65 4.7 4.14 5.96l-.9 3.3c-.09.32.26.58.54.4l3.98-2.63c.4.04.82.06 1.24.06 5.01 0 9-3.2 9-7.09S17.01 3 12 3Z" />
        </svg>
        {busy ? "카카오로 이동 중…" : "카카오로 3초 만에 시작하기"}
      </button>
      {failed ? (
        <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {failed}
        </p>
      ) : null}
    </>
  );
}
