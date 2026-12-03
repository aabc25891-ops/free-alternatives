import { Suspense } from "react";
import { sql } from "@/lib/db";
import SubmitForm, { type FormApp } from "./SubmitForm";

export const metadata = {
  title: "Submit a free tool",
  description:
    "Know a free or open-source alternative to a paid app? Send it in for review. No sign-up needed.",
  alternates: { canonical: "/submit" },
};

async function Loader() {
  const rows = await sql`
    SELECT a.name, a.slug, a.category,
      ARRAY(
        SELECT alt.name FROM alternatives alt
        WHERE alt.app_id = a.id ORDER BY alt.name
      ) AS alts
    FROM apps a
    ORDER BY a.name`;

  const apps: FormApp[] = rows.map((r) => ({
    name: r.name as string,
    slug: r.slug as string,
    category: r.category as string,
    alts: (r.alts as string[]) ?? [],
  }));
  return <SubmitForm apps={apps} />;
}

export default function Page() {
  return (
    <main className="enter mx-auto max-w-2xl px-4 pb-16 pt-6 sm:px-5 sm:pt-10">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
        Submit a free tool
      </h1>
      <p className="mt-3 text-base text-slate-600 sm:text-lg">
        Know a free or open-source alternative to a paid app? Send it in. No
        sign-up needed.
      </p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>The tool must be free, or have a free tier people can really use.</li>
        <li>The link must work.</li>
        <li>No affiliate links.</li>
        <li>We review every tool before it goes live.</li>
      </ul>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading...</p>}>
        <Loader />
      </Suspense>
    </main>
  );
}