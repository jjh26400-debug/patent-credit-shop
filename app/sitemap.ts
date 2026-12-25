import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/products";

function baseUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl();
  const staticPaths = ["", "/products", "/terms", "/privacy", "/refund"];

  let productPaths: string[] = [];
  try {
    const products = await listProducts();
    productPaths = products.map((p) => `/products/${p.slug}`);
  } catch {
    // DB에 닿지 못하면 정적 경로만 넣는다.
  }

  return [...staticPaths, ...productPaths].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
