import { Suspense } from "react";
import { sql } from "@/lib/db";
import AppBrowser, {
  type AppCard,
  type NewTool,
} from "./components/AppBrowser";

export const metadata = {
  title: { absolute: "DitchPaid: Free Alternatives to Paid Software" },
  description:
    "Find free and open-source alternatives to 40+ paid apps like Photoshop, Notion, Cursor and Zoom. Vote on whether they're still free, and see what you could save each year.",
  alternates: { canonical: "/" },
};

async function Loader() {
  const rows = await sql`
    SELECT a.id, a.name, a.slug, a.category, a.domain, a.popular_rank,
      a.price_usd, a.price_inr, COUNT(alt.id)::int AS alt_count
    FROM apps a
    LEFT JOIN alternatives alt ON alt.app_id = a.id
    GROUP BY a.id
    ORDER BY a.id`;

  const stats = await sql`
    SELECT MAX(created_at) AS last_updated,
      COUNT(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS new_count
    FROM alternatives`;

  const fresh = await sql`
    SELECT alt.id, alt.name, alt.url, a.name AS app, a.slug
    FROM alternatives alt JOIN apps a ON a.id = alt.app_id
    WHERE alt.created_at > now() - interval '7 days'
    ORDER BY alt.created_at DESC, alt.id DESC
    LIMIT 6`;

  const apps: AppCard[] = rows.map((r) => ({
    id: r.id as number,
    name: r.name as string,
    slug: r.slug as string,
    category: r.category as string,
    domain: (r.domain as string | null) ?? null,
    popularRank: r.popular_rank == null ? null : Number(r.popular_rank),
    usd: r.price_usd == null ? null : Number(r.price_usd),
    inr: r.price_inr == null ? null : Number(r.price_inr),
    count: r.alt_count as number,
  }));

  const newTools: NewTool[] = fresh.map((r) => ({
    id: r.id as number,
    name: r.name as string,
    url: r.url as string,
    app: r.app as string,
    slug: r.slug as string,
  }));

  const raw = stats[0].last_updated;
  const lastUpdated = raw
    ? new Date(raw as string).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  return (
    <AppBrowser
      apps={apps}
      lastUpdated={lastUpdated}
      newCount={stats[0].new_count as number}
      newTools={newTools}
    />
  );
}

export default function Home() {
  return (
    <main>
      <Suspense
        fallback={<p className="p-10 text-center text-slate-500">Loading...</p>}
      >
        <Loader />
      </Suspense>
    </main>
  );
}