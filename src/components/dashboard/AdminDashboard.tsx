"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  LayoutDashboard,
  Users,
  Gamepad2,
  ChartNoAxesColumn,
  Globe2,
  Monitor,
  Waypoints,
  Settings,
  PanelLeft,
  LogOut,
  ArrowUpRight,
  Download,
  Menu,
  X,
} from "lucide-react";
import type { Panel, Report } from "@/lib/report";
import { choices } from "@/lib/events";

const World = dynamic(() => import("./World"), {
  loading: () => <p>Loading map…</p>,
});
const nav = {
  Overview: LayoutDashboard,
  Visitors: Users,
  Gameplay: Gamepad2,
  Engagement: ChartNoAxesColumn,
  Geography: Globe2,
  Devices: Monitor,
  "Traffic Sources": Waypoints,
  Settings,
};
const defaults: Record<string, string> = { period: "7", interval: "Daily" };
const labels: Record<string, string> = {
  "7": "Last 7 days",
  "30": "Last 30 days",
  "90": "Last 90 days",
  "12 months": "Last 12 months",
  en: "English",
  "fa-AF": "Dari — دری",
  letter: "Letter Strike",
  word: "Word Strike",
  sentence: "Sentence Strike",
  progressive: "Progressive",
};
const fmt = (n: unknown) =>
  typeof n === "number" ? n.toLocaleString("en-US") : String(n ?? "—");
const regions = new Intl.DisplayNames(["en"], { type: "region" });
function country(code: string) {
  return code.length === 2 ? regions.of(code) : code;
}
function Sparkline({ series, label }: { series: Panel; label: string }) {
  const column = series.columns.indexOf(
    (
      { "Games started": "Games", "Unique visitors": "Visitors" } as Record<
        string,
        string
      >
    )[label] ?? label,
  );
  if (column < 1 || series.rows.length < 2) return null;
  const values = series.rows.map((row) => Number(row[column]));
  const peak = Math.max(...values);
  if (!peak) return null;
  const points = values
    .map((v, i) =>
      [(i * 72) / (values.length - 1), 18 - (v * 16) / peak].join(","),
    )
    .join(" ");
  return (
    <svg
      viewBox="-1 0 74 20"
      className="trend"
      role="img"
      aria-label={label + " trend, peak " + fmt(peak)}
    >
      <title>
        {label} · {fmt(values[0])} to {fmt(values.at(-1))} · peak {fmt(peak)}
      </title>
      <polyline
        points={points}
        stroke="currentColor"
        fill="none"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Chart({
  panel,
  index,
  area = false,
}: {
  panel: Panel;
  index: number;
  area?: boolean;
}) {
  const { rows, columns } = panel;
  const [hover, setHover] = useState<number>();
  if (!rows.length) return null;
  const maximum = Math.max(...rows.map((r) => Number(r[index])));
  const peak = Math.max(1, maximum);
  const point = (i: number) => [
    rows.length === 1 ? 150 : (300 * i) / (rows.length - 1),
    78 - (72 * Number(rows[i][index])) / peak,
  ];
  const points = rows.map((_, i) => point(i).join(",")).join(" ");
  const i = Math.min(hover ?? rows.length - 1, rows.length - 1);
  const color = area ? "#ffac86" : "#97f2dc";
  return (
    <article>
      <h2>
        {columns[index]}{" "}
        <small>
          {rows[i][0]} · {fmt(rows[i][index])}
        </small>
      </h2>
      <svg
        role="slider"
        tabIndex={0}
        aria-label={columns[index] + " over time, peak " + maximum}
        aria-valuemin={1}
        aria-valuemax={rows.length}
        aria-valuenow={i + 1}
        aria-valuetext={rows[i][0] + " · " + fmt(rows[i][index])}
        onKeyDown={(event) => {
          const positions: Record<string, number> = {
            ArrowLeft: i - 1,
            ArrowDown: i - 1,
            ArrowRight: i + 1,
            ArrowUp: i + 1,
            Home: 0,
            End: rows.length - 1,
          };
          if (Object.hasOwn(positions, event.key)) {
            event.preventDefault();
            setHover(
              Math.min(rows.length - 1, Math.max(0, positions[event.key])),
            );
          }
        }}
        viewBox="-4 0 308 84"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(
              0,
              Math.round(
                ((rows.length - 1) * (e.clientX - box.left)) / box.width,
              ),
            ),
          );
        }}
        onPointerLeave={() => setHover(undefined)}
      >
        {[6, 30, 54, 78].map((y) => (
          <path
            key={y}
            stroke="#303957"
            strokeWidth=".5"
            d={"M0 " + y + "h300"}
          />
        ))}
        {area && rows.length > 1 && (
          <polygon
            points={"0,78 " + points + " 300,78"}
            fill={color}
            opacity=".12"
          />
        )}
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx={point(i)[0]} cy={point(i)[1]} r="3" fill={color} />
      </svg>
      <div className="ends">
        <span>{rows[0][0]}</span>
        <span>{rows.at(-1)?.[0]}</span>
      </div>
    </article>
  );
}
function Table({
  panel,
  select,
}: {
  panel: Panel;
  select: (code: string) => void;
}) {
  const { title, columns, rows } = panel;
  const geo = title === "Countries";
  const bars = columns[0] === "Category" || geo || title === "Visit funnel";
  const max = bars ? Math.max(1, ...rows.map((row) => Number(row[1]))) : 1;
  return (
    <article className={columns.length > 4 || geo ? "wide" : ""}>
      <h2>{title}</h2>
      {title === "Visit history" && (
        <p>
          New visitors first appeared during this period. Visitors who came back
          during the same period count in both groups.
        </p>
      )}
      {title === "UTM tags" && (
        <p>
          Source / medium / campaign / term / content. Dashes mark missing or
          unlisted tags.
        </p>
      )}
      {geo &&
        (rows.some((r) => r[0] !== "Unknown") ? (
          <World panel={panel} select={select} />
        ) : (
          <p>
            These visits had no country signal. Earlier visits cannot be located
            retroactively.
          </p>
        ))}
      {title === "Returned from prior interval" && (
        <Chart panel={panel} index={1} />
      )}
      {rows.length ? (
        <div className="scroll" tabIndex={0} role="region" aria-label={title}>
          <table aria-label={title}>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {row.map((n, j) => (
                    <td key={j}>
                      {!j && bars && (
                        <i
                          style={{ width: (100 * Number(row[1])) / max + "%" }}
                          title={fmt(row[1])}
                        />
                      )}
                      <span>{geo && !j ? country(String(n)) : fmt(n)}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No readings available for this selection.</p>
      )}
    </article>
  );
}
function Content({
  data,
  section,
  select,
}: {
  data: Report;
  section: string;
  select: (code: string) => void;
}) {
  const { current, previous, panels } = data;
  const overview = section === "Overview";
  const visitors = section === "Visitors";
  const gameplay = section === "Gameplay";
  const series = panels.Overview[0];
  const tables = (list: Panel[]) =>
    list.map((panel) => (
      <Table key={panel.title} panel={panel} select={select} />
    ));
  if (section === "Settings")
    return (
      <article>
        <h2>Measurement</h2>
        <p>
          Collection {data.enabled ? "enabled" : "disabled"} · {data.retention}{" "}
          days of history · UTC
        </p>
        <p>
          Country reporting uses{" "}
          {data.geo
            ? "a configured hosting header, with browser time zone estimates as a fallback"
            : "browser time zone estimates"}
          . Device counts use broad categories. Anonymous browser IDs expire
          after 90 days. A new tab or 30 minutes away starts another visit.
        </p>
        <p>
          Progressive runs use automatic difficulty. Target filters include runs
          that cleared the selected type. Speed and accuracy describe the entire
          finished run.
        </p>
      </article>
    );
  return (
    <>
      {section === "Geography" && (
        <p>
          Map shading shows the share of visits. A time zone estimate can differ
          from the visitor’s location. Unknown means no valid hosting country or
          unambiguous browser time zone was available.
        </p>
      )}
      {section === "Traffic Sources" && !data.tags && (
        <p>
          Traffic categories are recorded. To include specific UTM values and
          referral domains, list them in NEXT_PUBLIC_ANALYTICS_TAGS before
          building.
        </p>
      )}
      {data.historyLimited && (
        <p role="status">
          Only the last {data.retention} days are retained. Older activity is
          unavailable.
        </p>
      )}
      {!current.Visits && (
        <article data-testid="admin-empty-data">
          <h2>
            {data.unavailable
              ? "Outside retained history"
              : "No activity recorded"}
          </h2>
          <p>
            {data.unavailable
              ? "Choose a more recent period to see recorded activity."
              : data.enabled
                ? "Genuine visits and games will appear here. Try a wider date range or reset the filters."
                : "Collection is disabled. Enable first-party analytics to record visits."}
          </p>
        </article>
      )}
      {!data.unavailable && (overview || visitors) && (
        <div className="metrics">
          {Object.entries(current).map(([label, n]) => {
            const before = previous?.[label as keyof typeof current];
            const delta =
              typeof n === "number" && typeof before === "number"
                ? Math.round(10 * (n - before)) / 10
                : null;
            return (
              <div key={label}>
                <span>{label}</span>
                <strong>
                  {fmt(n)}
                  <Sparkline label={label} series={series} />
                </strong>
                <small title={"Previous period: " + fmt(before)}>
                  {delta === null
                    ? "No comparison"
                    : (delta > 0 ? "↑ +" : delta < 0 ? "↓ " : "") +
                      fmt(delta) +
                      (label.includes("%") ? " pp" : "")}
                </small>
              </div>
            );
          })}
        </div>
      )}
      <div className="plots">
        {(overview || visitors) && (
          <>
            <Chart panel={series} index={1} />
            <Chart panel={series} index={visitors ? 2 : 3} area />
          </>
        )}
        {gameplay && (
          <>
            <Chart panel={series} index={4} />
            <Chart panel={series} index={5} area />
          </>
        )}
        {overview ? (
          <>
            <h2 className="wide">
              Live activity{" "}
              <small>Last 90 seconds · independent of date range</small>
            </h2>
            {tables(panels.Live)}
            {tables([
              ...panels.Gameplay.filter((panel) =>
                ["Game languages", "Targets by type"].includes(panel.title),
              ),
              panels.Devices[0],
              panels["Traffic Sources"][0],
            ])}
          </>
        ) : (
          tables(panels[section])
        )}
        {(overview || visitors || gameplay) && (
          <details className="wide">
            <summary>Activity data</summary>
            {tables([series])}
          </details>
        )}
      </div>
      {gameplay && (
        <p>
          Progressive difficulty increases automatically. Each run can include
          multiple target types. WPM and accuracy use finished runs.
        </p>
      )}
    </>
  );
}
export function AdminDashboard({ logout }: { logout: () => Promise<void> }) {
  const [section, setSection] = useState("Overview");
  const [collapsed, collapse] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const [filters, set] = useState(defaults);
  const [result, put] = useState<{
    query: string;
    data?: Report;
    error?: string;
  }>();
  const query = new URLSearchParams(filters).toString();
  const url = "/api/admin?" + query;
  const update = (key: string, value: string) =>
    set((f) => ({ ...f, [key]: value }));
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    let loading = false;
    async function refresh() {
      if (loading || document.hidden) return;
      clearTimeout(timer);
      loading = true;
      try {
        const res = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.status === 401) {
          location.replace("/admin/login");
          return;
        }
        if (!res.ok)
          throw Error(
            res.status === 400
              ? "Select a valid date range ending today or earlier."
              : "Reports are unavailable. Retrying shortly.",
          );
        const data = await res.json();
        if (!controller.signal.aborted) put({ query, data });
      } catch (e) {
        if (!controller.signal.aborted)
          put({
            query,
            error: e instanceof Error ? e.message : "Report unavailable",
          });
      } finally {
        loading = false;
        if (!controller.signal.aborted)
          timer = window.setTimeout(refresh, 30000);
      }
    }
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      controller.abort();
      clearTimeout(timer);
    };
  }, [url, query]);
  const ready = result?.query === query ? result : undefined;
  function links(compact = false) {
    return (
      <>
        <strong>{compact ? "TS" : "TypeStrike"}</strong>
        <nav aria-label="Analytics">
          {Object.entries(nav).map(([name, Icon]) => (
            <button
              key={name}
              title={name}
              aria-label={name}
              aria-current={section === name ? "page" : undefined}
              onClick={() => {
                setSection(name);
                drawer.current?.close();
              }}
            >
              <Icon size={18} />
              {!compact && name}
            </button>
          ))}
        </nav>
        <Link href="/" aria-label="Return to TypeStrike">
          <ArrowUpRight size={18} />
          {!compact && "Back to TypeStrike"}
        </Link>
        <form action={logout}>
          <button aria-label="Sign out">
            <LogOut size={18} />
            {!compact && "Sign out"}
          </button>
        </form>
      </>
    );
  }
  const options: Record<string, string[]> = {
    period: [
      "Today",
      "Yesterday",
      "7",
      "30",
      "90",
      "12 months",
      "All time",
      "Custom",
    ],
    interval: ["Daily", "Weekly", "Monthly"],
    language: choices.language,
    mode: choices.mode,
    difficulty: choices.difficulty,
    device: choices.device,
    country: result?.data?.countries || [],
    source: choices.source,
  };
  return (
    <div
      lang="en"
      dir="ltr"
      data-testid="admin-layout"
      className={"insight " + (collapsed ? "compact" : "")}
    >
      <aside>
        {links(collapsed)}
        <button
          aria-label="Toggle sidebar"
          onClick={() => collapse(!collapsed)}
        >
          <PanelLeft size={18} />
        </button>
      </aside>
      <dialog ref={drawer}>
        <button
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        {links()}
      </dialog>
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Open navigation"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu size={20} />
          </button>
          <h1>{section}</h1>
          <a className="download" href={url + "&csv=1"} aria-label="Export CSV">
            <Download size={16} /> CSV
          </a>
        </header>
        <div className="filters">
          {Object.entries(options).map(([key, values]) => (
            <select
              key={key}
              aria-label={key}
              value={filters[key] || ""}
              onChange={(e) => update(key, e.target.value)}
            >
              {!defaults[key] && (
                <option value="">
                  All{" "}
                  {key === "country"
                    ? "countries"
                    : key === "difficulty"
                      ? "difficulties"
                      : key + "s"}
                </option>
              )}
              {Array.from(
                new Set([...values, ...(filters[key] ? [filters[key]] : [])]),
              ).map((v) => (
                <option key={v} value={v}>
                  {key === "country" ? country(v) : labels[v] || v}
                </option>
              ))}
            </select>
          ))}
          {filters.period === "Custom" &&
            ["from", "to"].map((k) => (
              <input
                key={k}
                type="date"
                aria-label={k}
                value={filters[k] || ""}
                onChange={(e) => update(k, e.target.value)}
              />
            ))}
          <button onClick={() => set(defaults)}>Reset filters</button>
        </div>
        <p>
          UTC · Changes compare the previous period · Refreshes every 30 seconds
        </p>
        {ready?.data ? (
          <Content
            data={ready.data}
            section={section}
            select={(code) => update("country", code)}
          />
        ) : ready?.error ? (
          <p role="alert">{ready.error}</p>
        ) : (
          <article role="status" className="loading">
            Loading reports…
          </article>
        )}
      </main>
    </div>
  );
}
