"use client";

import { useActionState } from "react";
import { updateSettings, type ActionResult } from "@/app/admin/actions";
import { ResultMessage, SaveButton } from "@/components/admin/save-button";
import type { SiteSettings } from "@/lib/database.types";

const FIELDS: [keyof SiteSettings, string, string][] = [
  ["company_name", "상호", "(주)예시"],
  ["ceo_name", "대표자", "홍길동"],
  ["business_no", "사업자등록번호", "000-00-00000"],
  ["ecommerce_no", "통신판매업 신고번호", "제2026-서울강남-00000호"],
  ["address", "주소", "서울특별시 ..."],
  ["phone", "고객센터 전화", "02-000-0000"],
  ["email", "고객센터 이메일", "help@example.com"],
  ["privacy_officer", "개인정보 보호책임자", "홍길동"],
];

const field =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink outline-none focus:border-brand";

export function SettingsForm({ settings }: { settings: SiteSettings | null }) {
  const [result, action] = useActionState<ActionResult | null, FormData>(updateSettings, null);

  return (
    <form action={action} className="rounded-2xl border border-line bg-surface p-5">
      <div className="grid gap-3 md:grid-cols-2">
        {FIELDS.map(([key, label, placeholder]) => (
          <label key={key} className="block">
            <span className="text-sm text-ink-soft">{label}</span>
            <input
              name={key}
              defaultValue={(settings?.[key] as string) ?? ""}
              placeholder={placeholder}
              className={`mt-1 ${field}`}
            />
          </label>
        ))}
      </div>
      <div className="mt-4">
        <SaveButton />
      </div>
      <ResultMessage result={result} />
    </form>
  );
}
