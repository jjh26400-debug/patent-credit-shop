"use client";

import { useActionState } from "react";
import { refundOrder, type ActionResult } from "@/app/admin/actions";
import { ResultMessage, SaveButton } from "@/components/admin/save-button";

export function RefundForm({ orderId }: { orderId: string }) {
  const [result, action] = useActionState<ActionResult | null, FormData>(refundOrder, null);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("이 주문을 환불할까요? 결제가 취소되고 이용권을 회수합니다.")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="order_id" value={orderId} />
      <input type="hidden" name="reason" value="고객 요청" />
      <SaveButton label="환불" danger />
      <ResultMessage result={result} />
    </form>
  );
}
