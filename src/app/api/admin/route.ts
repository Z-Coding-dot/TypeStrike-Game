import { authorized, db } from "@/lib/db";
import { report, type Report } from "@/lib/report";

// Reuse the last aggregate across a dashboard refresh and a CSV download.
// The newest insert invalidates the entry, even across SQLite connections.
let cached: { key: string; expires: number; data: Report } | undefined;
function readReport(params: URLSearchParams) {
  const filters = new URLSearchParams(params);
  filters.delete("csv");
  filters.sort();
  const now = Date.now();
  const latest = db()
    .prepare("SELECT id FROM events ORDER BY rowid DESC LIMIT 1")
    .get();
  const key = JSON.stringify([
    filters.toString(),
    latest?.id,
    Math.floor(now / 86400000),
  ]);
  if (cached?.key === key && cached.expires > now) return cached.data;
  const data = report(filters);
  if (data) cached = { key, data, expires: now + 5000 };
  return data;
}
export async function GET(req: Request) {
  if (!(await authorized())) return new Response(null, { status: 401 });
  const p = new URL(req.url).searchParams;
  const data = readReport(p);
  if (!data) return new Response(null, { status: 400 });
  const headers = { "Cache-Control": "private, no-store" };
  if (!p.has("csv")) return Response.json(data, { headers });
  const rows: unknown[][] = [
    ["Overview", "Current", "Previous"],
    ...Object.entries(data.current).map(([label, value]) => [
      label,
      data.unavailable ? "Unavailable" : value,
      data.previous?.[label as keyof typeof data.current],
    ]),
  ];
  for (const [section, panels] of Object.entries(data.panels))
    for (const panel of panels)
      rows.push([], [section, panel.title], panel.columns, ...panel.rows);
  return new Response(
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v ?? "")
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n"),
    {
      headers: {
        ...headers,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=typestrike.csv",
      },
    },
  );
}
