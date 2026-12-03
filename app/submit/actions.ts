"use server";
import { headers } from "next/headers";
import { createHash } from "crypto";
import { sql } from "@/lib/db";

export type Values = {
  name: string;
  url: string;
  category: string;
  otherCategory: string;
  app: string;
  otherApp: string;
  pitch: string;
  freeLimit: string;
  email: string;
  platforms: string[];
  openSource: boolean;
  noSignup: boolean;
  isMaker: boolean;
};

export type SubmitState = { ok: boolean; message: string; values?: Values };

const PLATFORMS = ["Web", "Windows", "Mac", "Linux", "Android", "iOS"];
// For these sites many tools share one address, so we compare the full link.
const SHARED_HOSTS = ["github.com", "gitlab.com", "codeberg.org", "huggingface.co", "sourceforge.net"];
const MAX_PER_HOUR = 3;
const MAX_PER_DAY = 10;

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const DONE: SubmitState = {
  ok: true,
  message: "Thanks! Your tool was sent for review. We check new tools every few days.",
};

export async function submitTool(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  // Bot traps: a hidden field and a minimum fill-in time. Bots get a fake "success".
  const trap = clean(formData.get("website"), 200);
  const started = Number(formData.get("started"));
  if (trap || !started || Date.now() - started < 3000) return DONE;

  const values: Values = {
    name: clean(formData.get("name"), 60),
    url: clean(formData.get("url"), 200),
    category: clean(formData.get("category"), 60),
    otherCategory: clean(formData.get("otherCategory"), 60),
    app: clean(formData.get("app"), 60),
    otherApp: clean(formData.get("otherApp"), 60),
    pitch: clean(formData.get("pitch"), 140),
    freeLimit: clean(formData.get("freeLimit"), 80),
    email: clean(formData.get("email"), 120),
    platforms: formData.getAll("platforms").map(String).filter((p) => PLATFORMS.includes(p)),
    openSource: formData.get("openSource") === "on",
    noSignup: formData.get("noSignup") === "on",
    isMaker: formData.get("isMaker") === "on",
  };
  const fail = (message: string): SubmitState => ({ ok: false, message, values });

  if (values.name.length < 2) return fail("Please enter the tool's name.");
  if (!values.category) return fail("Please choose a category.");
  if (!values.app) return fail("Please choose which paid app it replaces.");

  let category = "";
  if (values.app === "other") {
    if (values.otherApp.length < 2)
      return fail("Please type the name of the paid app it replaces.");
    category = values.category === "other" ? values.otherCategory : values.category;
    if (category.length < 2) return fail("Please type a name for the new category.");
  }

  if (values.pitch.length < 10) return fail("Please describe the tool in at least 10 characters.");
  if (values.freeLimit.length < 3)
    return fail("Please say what is free, for example: 100% free, open-source.");
  if (values.platforms.length === 0) return fail("Please pick at least one platform.");
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email))
    return fail("That email address doesn't look right.");

  let url: URL;
  try {
    url = new URL(values.url);
  } catch {
    return fail("Please enter a full website link starting with https://");
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)
  ) {
    return fail("Please use a normal https:// link to the tool's website.");
  }
  const cleanUrl = `https://${host}${url.pathname.replace(/\/+$/, "")}`;

  if (values.app !== "other") {
    const found = await sql`SELECT category FROM apps WHERE slug = ${values.app}`;
    if (found.length === 0) return fail("Please choose the paid app from the list.");
    category = found[0].category as string;
  }

  // Limit how many tools one connection can send (stored as a scrambled hash).
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const ipHash = createHash("sha256")
    .update(ip + (process.env.VOTE_SALT ?? ""))
    .digest("hex");
  const recent = await sql`
    SELECT COUNT(*) FILTER (WHERE created_at > now() - interval '1 hour')::int AS hour,
           COUNT(*)::int AS day
    FROM submissions
    WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 day'`;
  if (recent[0].hour >= MAX_PER_HOUR || recent[0].day >= MAX_PER_DAY) {
    return fail("You've sent several tools already. Please try again later.");
  }

  // Block tools we already list or already have waiting.
  const lower = cleanUrl.toLowerCase();
  const exists = SHARED_HOSTS.includes(host)
    ? await sql`
        SELECT 1 FROM alternatives WHERE lower(rtrim(url, '/')) = ${lower}
        UNION ALL
        SELECT 1 FROM submissions WHERE status = 'pending' AND lower(url) = ${lower}
        LIMIT 1`
    : await sql`
        SELECT 1 FROM alternatives
        WHERE url ILIKE ${`https://${host}%`} OR url ILIKE ${`https://www.${host}%`}
           OR url ILIKE ${`http://${host}%`} OR url ILIKE ${`http://www.${host}%`}
        UNION ALL
        SELECT 1 FROM submissions WHERE status = 'pending' AND domain = ${host}
        LIMIT 1`;
  if (exists.length > 0) {
    return fail("We already have this tool, or it's waiting for review. Thank you!");
  }

  await sql`
    INSERT INTO submissions
      (tool_name, url, domain, app_slug, other_app, category, pitch, free_limit,
       platforms, open_source, no_signup, is_maker, email, ip_hash)
    VALUES
      (${values.name}, ${cleanUrl}, ${host},
       ${values.app === "other" ? null : values.app},
       ${values.app === "other" ? values.otherApp : null},
       ${category}, ${values.pitch}, ${values.freeLimit}, ${values.platforms},
       ${values.openSource}, ${values.noSignup}, ${values.isMaker},
       ${values.email || null}, ${ipHash})`;

  return DONE;
}