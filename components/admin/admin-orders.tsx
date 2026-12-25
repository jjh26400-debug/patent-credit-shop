import { won } from "@/lib/format";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { RefundForm } from "@/components/admin/refund-form";

const STATUS_LABEL: Record<string, { text: string; className: string }> = {
  pending: { text: "결제 대기", className: "bg-canvas-tint text-ink-soft" },
  paid: { text: "결제 완료", className: "bg-ok-soft text-ok" },
  failed: { text: "실패", className: "bg-warn-soft text-warn" },
  canceled: { text: "취소", className: "bg-canvas-tint text-ink-mute" },
  refunded: { text: "환불", className: "bg-warn-soft text-warn" },
};

export async function AdminOrders() {
  const admin = getSupabaseAdmin();
  const { data: orders } = await admin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (!orders?.length) {
    return (
      <p className="rounded-2xl border border-line bg-surface p-6 text-ink-mute">
        아직 주문이 없습니다.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-line text-ink-mute">
          <tr>
            <th className="px-4 py-3 font-medium">주문번호</th>
            <th className="px-4 py-3 font-medium">상품</th>
            <th className="px-4 py-3 font-medium">금액</th>
            <th className="px-4 py-3 font-medium">상태</th>
            <th className="px-4 py-3 font-medium">일시</th>
            <th className="px-4 py-3 font-medium">환불</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((order) => {
            const status = STATUS_LABEL[order.status] ?? STATUS_LABEL.pending;
            return (
              <tr key={order.id}>
                <td className="px-4 py-3 font-mono text-xs text-ink-soft">{order.order_no}</td>
                <td className="px-4 py-3 text-ink">
                  {order.product_name}
                  <span className="ml-2 text-ink-mute">{order.credits}건</span>
                </td>
                <td className="px-4 py-3 text-ink">{won(order.amount)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>
                    {status.text}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-mute">
                  {new Date(order.created_at).toLocaleString("ko-KR")}
                </td>
                <td className="px-4 py-3">
                  {order.status === "paid" ? <RefundForm orderId={order.id} /> : <span className="text-ink-mute">—</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
