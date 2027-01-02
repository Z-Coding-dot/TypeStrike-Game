import { db, limited, retention } from "@/lib/db";
import { valid, type Reading } from "@/lib/events";
import { isValid } from "i18n-iso-countries";

function countryCode(value: string | null) {
  const code = value?.trim().toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(code) && isValid(code) ? code : "";
}

export async function POST(request: Request) {
  const reject = (status = 400) => new Response(null, { status });
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true") return reject(404);
  const headers = request.headers;
  if (
    (headers.has("sec-fetch-site")
      ? headers.get("sec-fetch-site") !== "same-origin"
      : headers.get("origin") !== new URL(request.url).origin) ||
    headers.get("content-type") !== "application/json" ||
    headers.get("sec-gpc") === "1"
  )
    return reject(403);
  if (Number(headers.get("content-length") ?? Infinity) > 20000)
    return reject(413);
  const batch: Reading[] = await request.json().catch(() => null);
  if (
    !Array.isArray(batch) ||
    !batch.length ||
    batch.length > 20 ||
    !batch.every((e) => valid(e) && e.v === batch[0].v && e.s === batch[0].s)
  )
    return reject();
  if (limited("global", 3000) || limited(batch[0].v, 90)) return reject(429);
  const allowed = (process.env.NEXT_PUBLIC_ANALYTICS_TAGS || "")
    .split(",")
    .filter(Boolean);
  const header = process.env.ANALYTICS_COUNTRY_HEADER?.trim();
  const provider = header ? countryCode(headers.get(header)) : "";
  const estimate = countryCode(headers.get("x-typestrike-country"));
  const country = provider || estimate || "Unknown";
  const countrySource = provider
    ? "provider"
    : estimate
      ? "estimate"
      : "unavailable";
  const d = db(),
    now = Date.now();
  const insert = d.prepare("INSERT OR IGNORE INTO events VALUES(?,?,?,?,?,?)");
  d.exec("BEGIN IMMEDIATE");
  try {
    d.prepare("DELETE FROM events WHERE t<?").run(now - retention * 86400000);
    for (const e of batch) {
      e.referral = allowed.includes(e.referral) ? e.referral : "";
      const tags = e.campaign.split("/");
      if (
        tags.length !== 5 ||
        !tags.every((x) => x === "-" || allowed.includes(x)) ||
        tags.every((x) => x === "-")
      )
        e.campaign = "";
      insert.run(
        e.id,
        now,
        e.v,
        e.s,
        e.name,
        JSON.stringify({ ...e, country, countrySource }),
      );
    }
    d.exec("COMMIT");
  } catch (error) {
    d.exec("ROLLBACK");
    throw error;
  }
  return reject(204);
}
