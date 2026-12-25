"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_NAME } from "@/lib/site";

type Turn = { role: "user" | "assistant"; content: string };

const GREETING =
  "안녕하세요. 이용권 가격, 결제, 환불, 도구 사용 방법을 안내해 드립니다. 무엇을 도와드릴까요?";

const SUGGESTIONS = ["5건과 10건 중 뭐가 나아요?", "환불이 되나요?", "이용권은 어떻게 쓰나요?"];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const conversationId = useRef<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [turns, busy]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;

    setInput("");
    setTurns((prev) => [...prev, { role: "user", content: question }]);
    setBusy(true);

    try {
      const history = turns.slice(-6);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: question, history, conversationId: conversationId.current }),
      });

      const id = res.headers.get("x-conversation-id");
      if (id) conversationId.current = id;

      if (!res.body) {
        const fallback = await res.text();
        setTurns((prev) => [...prev, { role: "assistant", content: fallback }]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      setTurns((prev) => [...prev, { role: "assistant", content: "" }]);

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setTurns((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: answer };
          return next;
        });
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        { role: "assistant", content: "연결이 끊겼습니다. 잠시 후 다시 시도해 주세요." },
      ]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "상담 닫기" : "상담 열기"}
        className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden>
            <path d="M12 3C6.99 3 3 6.42 3 10.64c0 2.4 1.3 4.53 3.35 5.93l-.78 3.02c-.1.38.31.69.64.49l3.55-2.18c.73.14 1.48.21 2.24.21 5.01 0 9-3.42 9-7.64S17.01 3 12 3Z" />
          </svg>
        )}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="상담"
          className="fixed bottom-24 right-5 z-50 flex h-[min(32rem,calc(100vh-8rem))] w-[min(23rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        >
          <header className="border-b border-line px-4 py-3">
            <p className="font-bold text-ink">{SITE_NAME} 상담</p>
            <p className="mt-0.5 text-xs text-ink-mute">
              AI가 답합니다. 특허 가능성·침해 판단은 변리사에게 문의하세요.
            </p>
          </header>

          <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <Bubble role="assistant">{GREETING}</Bubble>

            {turns.length === 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-brand hover:text-brand"
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : null}

            {turns.map((t, i) => (
              <Bubble key={i} role={t.role}>
                {t.content || (t.role === "assistant" && busy ? "…" : "")}
              </Bubble>
            ))}

            {busy && turns[turns.length - 1]?.role === "user" ? (
              <Bubble role="assistant">
                <span className="inline-flex gap-1" aria-label="답변 작성 중">
                  <Dot /> <Dot delay="0.15s" /> <Dot delay="0.3s" />
                </span>
              </Bubble>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-line px-3 py-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="무엇이 궁금하세요?"
              aria-label="질문"
              className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-brand"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="shrink-0 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              보내기
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  const mine = role === "user";
  return (
    <div className={mine ? "flex justify-end" : "flex justify-start"}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          mine ? "bg-brand text-white" : "bg-canvas text-ink"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function Dot({ delay = "0s" }: { delay?: string }) {
  return (
    <span
      className="size-1.5 animate-bounce rounded-full bg-ink-mute"
      style={{ animationDelay: delay }}
    />
  );
}
