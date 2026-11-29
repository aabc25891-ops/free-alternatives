import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { categorySlug } from "@/lib/categories";
import { AppTile, type AppCard } from "@/app/components/AppBrowser";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const rows = await sql`SELECT DISTINCT category FROM apps`;
  const match = rows.find((r) => categorySlug(r.category as string) === slug);
  if (!match) return { title: "Category not found" };
  const name = match.category as string;
  return {
    title: `Free alternatives for ${name} apps`,
    description: `Free and open-source alternatives to paid ${name} apps.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

async function Content({ params }: Props) {
  const { slug } = await params;
  const rows = await sql`
    SELECT a.id, a.name, a.slug, a.category, a.domain, a.popular_rank,
      a.price_usd, a.price_inr, COUNT(alt.id)::int AS alt_count
    FROM apps a LEFT JOIN alternatives alt ON alt.app_id = a.id
    GROUP BY a.id
    ORDER BY a.name`;

  const apps: AppCard[] = rows
    .filter((r) => categorySlug(r.category as string) === slug)
    .map((r) => ({
      id: r.id as number,
      name: r.name as string,
      slug: r.slug as string,
      category: r.category as string,
      domain: (r.domain as string | null) ?? null,
      usd: r.price_usd == null ? null : Number(r.price_usd),
      inr: r.price_inr == null ? null : Number(r.price_inr),
      count: r.alt_count as number,
      popularRank: r.popular_rank == null ? null : Number(r.popular_rank),
    }));

  if (apps.length === 0) notFound();

  return (
    <div className="enter">
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
        {apps[0].category}
      </h1>
      <p className="mt-3 text-lg text-slate-600">
        {apps.length} paid {apps.length === 1 ? "app" : "apps"} with free
        alternatives.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((a) => (
          <AppTile key={a.id} a={a} />
        ))}
      </div>
    </div>
  );
}

export default function Page({ params }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-8">
      <Link
        href="/categories"
        className="inline-flex min-h-11 items-center font-semibold text-slate-600"
      >
        ← All categories
      </Link>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading...</p>}>
        <Content params={params} />
      </Suspense>
    </main>
  );
}