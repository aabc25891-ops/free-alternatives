import type { MetadataRoute } from "next";
import { sql } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { categorySlug } from "@/lib/categories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const apps = await sql`SELECT slug FROM apps`;
  const cats = await sql`SELECT DISTINCT category FROM apps`;
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/categories`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/calculator`, changeFrequency: "monthly", priority: 0.8 },
    ...cats.map((c) => ({
      url: `${SITE_URL}/category/${categorySlug(c.category as string)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...apps.map((r) => ({
      url: `${SITE_URL}/alternatives/${r.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}