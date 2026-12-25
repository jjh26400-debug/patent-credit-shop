import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { ChatMessage, ChatVerdict } from "@/lib/database.types";

const VERDICT_LABEL: Record<ChatVerdict, { text: string; className: string }> = {
  allow: { text: "답변함", className: "bg-ok-soft text-ok" },
  deny_offtopic: { text: "주제 밖", className: "bg-canvas-tint text-ink-mute" },
  deny_patent: { text: "특허 상담 거절", className: "bg-warn-soft text-warn" },
  rate_limited: { text: "횟수 초과", className: "bg-warn-soft text-warn" },
  error: { text: "오류", className: "bg-danger-soft text-danger" },
};

function when(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" });
}

export async function AdminChats() {
  const admin = getSupabaseAdmin();

  const { data: conversations } = await admin
    .from("chat_conversations")
    .select("id, created_at, last_at, user_id")
    .order("last_at", { ascending: false })
    .limit(20);

  if (!conversations?.length) {
    return (
      <p className="rounded-2xl border border-line bg-surface p-6 text-ink-mute">
        아직 상담 기록이 없습니다.
      </p>
    );
  }

  const { data: messages } = await admin
    .from("chat_messages")
    .select("*")
    .in(
      "conversation_id",
      conversations.map((c) => c.id),
    )
    .order("created_at");

  const byConversation = new Map<string, ChatMessage[]>();
  for (const m of messages ?? []) {
    const list = byConversation.get(m.conversation_id) ?? [];
    list.push(m);
    byConversation.set(m.conversation_id, list);
  }

  return (
    <div className="space-y-4">
      {conversations.map((c) => {
        const turns = byConversation.get(c.id) ?? [];
        return (
          <details key={c.id} className="rounded-2xl border border-line bg-surface">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-5 py-4 text-sm">
              <span className="font-semibold text-ink">
                {turns.find((t) => t.role === "user")?.content.slice(0, 50) ?? "(질문 없음)"}
              </span>
              <span className="text-ink-mute">· {turns.length}개 메시지</span>
              <span className="text-ink-mute">· {when(c.last_at)}</span>
              <span className="text-ink-mute">· {c.user_id ? "회원" : "비회원"}</span>
            </summary>

            <div className="space-y-3 border-t border-line px-5 py-4">
              {turns.map((t) => (
                <div key={t.id} className={t.role === "user" ? "" : "pl-6"}>
                  <div className="mb-1 flex items-center gap-2 text-xs text-ink-mute">
                    <span className="font-semibold">{t.role === "user" ? "손님" : "챗봇"}</span>
                    {t.verdict ? (
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${VERDICT_LABEL[t.verdict].className}`}
                      >
                        {VERDICT_LABEL[t.verdict].text}
                      </span>
                    ) : null}
                    <span>{when(t.created_at)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-ink-soft">{t.content}</p>
                </div>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}
