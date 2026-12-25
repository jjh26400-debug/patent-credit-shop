"use client";

import { useActionState } from "react";
import { updateProduct, type ActionResult } from "@/app/admin/actions";
import { ResultMessage, SaveButton } from "@/components/admin/save-button";
import type { Product } from "@/lib/database.types";

const field =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink outline-none focus:border-brand";

export function ProductForm({ product }: { product: Product }) {
  const [result, action] = useActionState<ActionResult | null, FormData>(updateProduct, null);

  return (
    <form action={action} className="rounded-2xl border border-line bg-surface p-5">
      <input type="hidden" name="id" value={product.id} />
      <p className="mb-4 font-mono text-xs text-ink-mute">{product.slug}</p>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="text-sm text-ink-soft">상품명</span>
          <input name="name" defaultValue={product.name} className={`mt-1 ${field}`} />
        </label>
        <label className="block">
          <span className="text-sm text-ink-soft">설명</span>
          <input name="summary" defaultValue={product.summary} className={`mt-1 ${field}`} />
        </label>
        <label className="block">
          <span className="text-sm text-ink-soft">가격 (원)</span>
          <input
            name="price"
            inputMode="numeric"
            defaultValue={product.price}
            className={`mt-1 ${field}`}
          />
        </label>
        <label className="block">
          <span className="text-sm text-ink-soft">지급 이용권 (건)</span>
          <input
            name="credits"
            inputMode="numeric"
            defaultValue={product.credits}
            className={`mt-1 ${field}`}
          />
        </label>
      </div>

      <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product.active}
          className="size-4 accent-[var(--brand)]"
        />
        판매 중
      </label>

      <div className="mt-4">
        <SaveButton />
      </div>
      <ResultMessage result={result} />
    </form>
  );
}
