import { getSupabaseAdmin } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/product-form";

export async function AdminProducts() {
  const admin = getSupabaseAdmin();
  const { data: products } = await admin.from("products").select("*").order("sort");

  if (!products?.length) {
    return (
      <p className="rounded-2xl border border-line bg-surface p-6 text-ink-mute">
        등록된 상품이 없습니다.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <ProductForm key={product.id} product={product} />
      ))}
    </div>
  );
}
