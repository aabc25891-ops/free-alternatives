import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const rows = await sql`
  SELECT a.name AS app, alt.name, alt.url
  FROM alternatives alt
  JOIN apps a ON a.id = alt.app_id
  ORDER BY a.name, alt.name`;

console.log(`Checking ${rows.length} links...`);
const broken = [];
const blocked = [];

async function check(r) {
  try {
    const res = await fetch(r.url, {
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
      headers: { "User-Agent": "Mozilla/5.0 DitchPaid link check" },
    });
    if (res.status === 403 || res.status === 429 || res.status === 999) blocked.push(r);
    else if (res.status >= 400) broken.push({ ...r, why: res.status });
  } catch (e) {
    broken.push({ ...r, why: "no response" });
  }
}

for (let i = 0; i < rows.length; i += 5) {
  await Promise.all(rows.slice(i, i + 5).map(check));
}

console.log("\nBROKEN:");
broken.forEach((r) => console.log(`- ${r.app} > ${r.name}: ${r.url} (${r.why})`));
console.log(`\nBlocked the checker, probably fine (${blocked.length}):`);
blocked.forEach((r) => console.log(`- ${r.name}: ${r.url}`));
console.log(`\nDone. ${broken.length} broken of ${rows.length}.`);