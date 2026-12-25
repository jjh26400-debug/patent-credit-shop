/**
 * Hand-maintained subset of the generated Supabase types.
 * Regenerate the full file with:
 *   npx supabase gen types typescript --project-id ntcwsjxalhfqotwxabor
 */

export type OrderStatus = "pending" | "paid" | "failed" | "canceled" | "refunded";

export type Product = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  credits: number;
  price: number;
  list_price: number | null;
  badge: string | null;
  active: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  order_no: string;
  user_id: string;
  product_id: string;
  product_name: string;
  credits: number;
  amount: number;
  buyer_email: string | null;
  status: OrderStatus;
  payment_key: string | null;
  method: string | null;
  approved_at: string | null;
  refunded_at: string | null;
  created_at: string;
};

export type CreditLedgerRow = {
  id: number;
  user_id: string;
  delta: number;
  reason: "purchase" | "consume" | "refund" | "admin";
  order_id: string | null;
  ref: string | null;
  note: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  display_name: string | null;
  is_admin: boolean;
  created_at: string;
};

export type SiteSettings = {
  id: number;
  company_name: string;
  ceo_name: string;
  business_no: string;
  ecommerce_no: string;
  address: string;
  phone: string;
  email: string;
  privacy_officer: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      products: {
        Row: Product;
        Insert: Omit<Product, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Product>;
        Relationships: [];
      };
      orders: {
        Row: Order;
        Insert: Pick<
          Order,
          "order_no" | "user_id" | "product_id" | "product_name" | "credits" | "amount"
        > &
          Partial<Omit<Order, "order_no" | "user_id" | "product_id" | "product_name" | "credits" | "amount">>;
        Update: Partial<Order>;
        Relationships: [];
      };
      credit_ledger: {
        Row: CreditLedgerRow;
        Insert: Omit<CreditLedgerRow, "id" | "created_at">;
        Update: Partial<CreditLedgerRow>;
        Relationships: [];
      };
      profiles: {
        Row: Profile;
        Insert: Profile;
        Update: Partial<Profile>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettings;
        Insert: Partial<SiteSettings>;
        Update: Partial<SiteSettings>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      complete_order: {
        Args: {
          p_order_no: string;
          p_payment_key: string;
          p_method: string;
          p_approved_at: string;
        };
        Returns: Order;
      };
      consume_credit: { Args: { p_user: string; p_ref: string }; Returns: number };
      credit_balance: { Args: { p_user: string }; Returns: number };
      refund_order: { Args: { p_order_id: string }; Returns: number };
      my_credit_balance: { Args: Record<PropertyKey, never>; Returns: number };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: { order_status: OrderStatus };
    CompositeTypes: Record<never, never>;
  };
};
