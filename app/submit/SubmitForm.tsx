"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitTool, type SubmitState } from "./actions";

export type FormApp = {
  name: string;
  slug: string;
  category: string;
  alts: string[];
};

const PLATFORMS = ["Web", "Windows", "Mac", "Linux", "Android", "iOS"];
const initial: SubmitState = { ok: false, message: "" };

const field =
  "min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 text-base outline-none focus:border-green-700";
const label = "mb-1 block text-sm font-semibold text-slate-700";

export default function SubmitForm({ apps }: { apps: FormApp[] }) {
  const [state, action, pending] = useActionState(submitTool, initial);
  const [category, setCategory] = useState("");
  const [app, setApp] = useState("");
  const started = useRef<HTMLInputElement>(null);
  const v = state.values;

  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);

  const categories = Array.from(new Set(apps.map((a) => a.category))).sort();
  const inCategory = apps.filter((a) => a.category === category);
  const selected = apps.find((a) => a.slug === app);

  if (state.ok) {
    return (
      <div className="card enter mt-6 text-center">
        <div className="text-2xl font-bold">Thank you!</div>
        <p className="mt-2 text-slate-600">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="card relative mt-6 space-y-5">
      <div
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="started" ref={started} />

      {state.message && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {state.message}
        </p>
      )}

      <div>
        <label className={label} htmlFor="name">Tool name</label>
        <input id="name" name="name" maxLength={60} required defaultValue={v?.name} className={field} />
      </div>

      <div>
        <label className={label} htmlFor="url">Website link</label>
        <input
          id="url"
          name="url"
          type="url"
          maxLength={200}
          required
          placeholder="https://"
          defaultValue={v?.url}
          className={field}
        />
      </div>

      <div className="space-y-3">
        <div>
          <label className={label} htmlFor="category">1. Choose a category</label>
          <select
            id="category"
            name="category"
            required
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setApp(e.target.value === "other" ? "other" : "");
            }}
            className={field}
          >
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
            <option value="other">Other (a new category)</option>
          </select>
        </div>

        {category && category !== "other" && (
          <div>
            <label className={label} htmlFor="app">2. Which paid app does it replace?</label>
            <select
              id="app"
              name="app"
              required
              value={app}
              onChange={(e) => setApp(e.target.value)}
              className={field}
            >
              <option value="" disabled>Choose an app</option>
              {inCategory.map((a) => (
                <option key={a.slug} value={a.slug}>{a.name}</option>
              ))}
              <option value="other">Not listed (type it below)</option>
            </select>
          </div>
        )}

        {category === "other" && (
          <>
            <input type="hidden" name="app" value="other" />
            <div>
              <label className={label} htmlFor="otherCategory">New category name</label>
              <input
                id="otherCategory"
                name="otherCategory"
                maxLength={60}
                required
                placeholder="For example: Music production"
                defaultValue={v?.otherCategory}
                className={field}
              />
            </div>
          </>
        )}

        {app === "other" && (
          <div>
            <label className={label} htmlFor="otherApp">Name of the paid app</label>
            <input
              id="otherApp"
              name="otherApp"
              maxLength={60}
              required
              placeholder="The paid app this tool replaces"
              defaultValue={v?.otherApp}
              className={field}
            />
            <p className="mt-1 text-xs text-slate-500">
              We&apos;ll check it and may add the app to the site too.
            </p>
          </div>
        )}

        {selected && (
          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
            {selected.alts.length > 0 ? (
              <>
                Already listed for {selected.name}:{" "}
                <span className="font-semibold">{selected.alts.join(", ")}</span>.
                Is yours different? Send it in!
              </>
            ) : (
              <>
                No free alternatives are listed for {selected.name} yet. Yours
                could be the first!
              </>
            )}
          </div>
        )}
      </div>

      <div>
        <label className={label} htmlFor="pitch">One-line description</label>
        <input
          id="pitch"
          name="pitch"
          maxLength={140}
          required
          placeholder="What does it do, in one sentence?"
          defaultValue={v?.pitch}
          className={field}
        />
      </div>

      <div>
        <label className={label} htmlFor="freeLimit">What is free?</label>
        <input
          id="freeLimit"
          name="freeLimit"
          maxLength={80}
          required
          placeholder="For example: 100% free, open-source"
          defaultValue={v?.freeLimit}
          className={field}
        />
      </div>

      <div>
        <span className={label}>Platforms</span>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <label key={p} className="pill cursor-pointer gap-2">
              <input
                type="checkbox"
                name="platforms"
                value={p}
                defaultChecked={v?.platforms.includes(p)}
              />
              {p}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="openSource" defaultChecked={v?.openSource} />
          It is open source
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="noSignup" defaultChecked={v?.noSignup} />
          It works without signing up
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isMaker" defaultChecked={v?.isMaker} />
          I made this tool
        </label>
      </div>

      <div>
        <label className={label} htmlFor="email">Your email (optional)</label>
        <input
          id="email"
          name="email"
          type="email"
          maxLength={120}
          defaultValue={v?.email}
          className={field}
        />
        <p className="mt-1 text-xs text-slate-500">
          Only used to tell you when your tool is reviewed. We don&apos;t share it.
        </p>
      </div>

      <button disabled={pending} className="btn-go w-full justify-center disabled:opacity-60">
        {pending ? "Sending..." : "Send for review"}
      </button>
    </form>
  );
}