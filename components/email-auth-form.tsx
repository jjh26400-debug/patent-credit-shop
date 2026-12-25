"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

function messageFor(raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "이메일 또는 비밀번호가 맞지 않습니다.";
  }
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "이미 가입된 이메일입니다. 로그인해 주세요.";
  }
  if (m.includes("password should be") || m.includes("weak password")) {
    return "비밀번호가 너무 짧습니다. 8자 이상으로 정해 주세요.";
  }
  if (m.includes("email address") && m.includes("invalid")) {
    return "이메일 주소 형식이 올바르지 않습니다.";
  }
  if (m.includes("email not confirmed")) {
    return "메일로 보낸 확인 링크를 먼저 눌러 주세요.";
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "시도가 너무 잦습니다. 잠시 후 다시 해 주세요.";
  }
  return "처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export function EmailAuthForm({ next }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const target = next && next.startsWith("/") ? next : "/";

  function switchTo(to: Mode) {
    setMode(to);
    setError(null);
    setNotice(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (password.length < 8) {
      setError("비밀번호는 8자 이상으로 정해 주세요.");
      return;
    }

    setBusy(true);
    const supabase = getSupabaseBrowser();

    if (mode === "signin") {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(messageFor(signInError.message));
        setBusy(false);
        return;
      }
    } else {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
      if (signUpError) {
        setError(messageFor(signUpError.message));
        setBusy(false);
        return;
      }
      if (!data.session) {
        setNotice("가입 확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요.");
        setBusy(false);
        return;
      }
    }

    router.push(target);
    router.refresh();
  }

  const fieldClass =
    "w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-brand";

  return (
    <div className="text-left">
      <div className="flex rounded-xl bg-canvas p-1" role="tablist">
        {(
          [
            ["signin", "로그인"],
            ["signup", "회원가입"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => switchTo(value)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition-colors ${
              mode === value ? "bg-surface text-ink shadow-sm" : "text-ink-mute hover:text-ink-soft"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink-soft">
            이메일
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink-soft">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8자 이상"
            className={fieldClass}
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
            {error}
          </p>
        ) : null}

        {notice ? (
          <p role="status" className="rounded-xl bg-ok-soft px-4 py-3 text-sm text-ok">
            {notice}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-brand px-4 py-3.5 font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "처리 중…" : mode === "signin" ? "로그인" : "가입하고 시작하기"}
        </button>
      </form>
    </div>
  );
}
