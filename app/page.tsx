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
  const toolRows = await sql`
    SELECT alt.name,
      MIN(alt.url) AS url,
      COUNT(DISTINCT alt.app_id)::int AS replaces,
      (ARRAY_AGG(a.slug ORDER BY a.popular_rank NULLS LAST))[1] AS slug,
      (ARRAY_AGG(a.name ORDER BY a.popular_rank NULLS LAST))[1] AS app
    FROM alternatives alt
    JOIN apps a ON a.id = alt.app_id
    GROUP BY alt.name
    ORDER BY replaces DESC, MIN(a.popular_rank) NULLS LAST, alt.name
    LIMIT 12`;
  const tools = toolRows.map((r) => {
    let domain = "";
    try {
      domain = new URL(r.url as string).hostname.replace(/^www\./, "");
    } catch {}
    return {
      name: r.name as string,
      domain,
      slug: r.slug as string,
      app: r.app as string,
      replaces: Number(r.replaces),
    };
  });
  return (
    <AppBrowser
      apps={apps}
      lastUpdated={lastUpdated}
      newCount={stats[0].new_count as number}
      newTools={newTools}
      tools={tools}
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