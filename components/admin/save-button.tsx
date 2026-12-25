"use client";

import { useFormStatus } from "react-dom";
import type { ActionResult } from "@/app/admin/actions";

export function SaveButton({ label = "저장", danger = false }: { label?: string; danger?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
        danger ? "bg-danger hover:opacity-90" : "bg-brand hover:bg-brand-strong"
      }`}
    >
      {pending ? "처리 중…" : label}
    </button>
  );
}

export function ResultMessage({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p
      role="status"
      className={`mt-3 rounded-xl px-3 py-2 text-sm ${
        result.ok ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"
      }`}
    >
      {result.message}
    </p>
  );
}
