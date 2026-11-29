import { Suspense } from "react";
import Link from "next/link";
import { sql } from "@/lib/db";
import { categorySlug } from "@/lib/categories";

export const metadata = {
  title: "Browse by category",
  description: "Find free alternatives to paid software, grouped by category.",
  alternates: { canonical: "/categories" },
};

async function List() {
  const rows = await sql`
    SELECT a.category, COUNT(DISTINCT a.id)::int AS apps, COUNT(alt.id)::int AS tools
    FROM apps a LEFT JOIN alternatives alt ON alt.app_id = a.id
    GROUP BY a.category
    ORDER BY apps DESC, a.category`;

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((r) => (
        <Link
          key={r.category as string}
          href={`/category/${categorySlug(r.category as string)}`}
          className="card lift block"
        >
          <div className="text-xl font-bold">{r.category as string}</div>
          <div className="mt-1 text-sm text-slate-600">
            {r.apps as number} paid apps · {r.tools as number} free alternatives
          </div>
          <div className="mt-4 text-sm font-bold text-green-700">Browse →</div>
        </Link>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <main className="enter mx-auto max-w-6xl px-5 pb-16 pt-10">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
        Browse by category
      </h1>
      <p className="mt-3 text-lg text-slate-600">
        Pick a type of software and see what you can replace with free tools.
      </p>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading...</p>}>
        <List />
      </Suspense>
    </main>
  );
}