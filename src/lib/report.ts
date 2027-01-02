import type { Row, EventName } from "./events";
import { db, retention } from "./db";
const day = 86400000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const group = (rows: Row[], key: (r: Row) => string) =>
  Object.entries(Object.groupBy(rows, key)) as [string, Row[]][];
const distinct = (rows: Row[], k: "s" | "v" | "run" = "v") =>
  new Set(rows.map((r) => r[k])).size;
const events = (rows: Row[], name: EventName) =>
  rows.filter((r) => r.name === name);
const pct = (a: number, b: number) =>
  b ? Math.round((1000 * a) / b) / 10 : null;
const mean = (
  rows: Row[],
  key: "duration" | "wpm" | "accuracy" | "targets" | "level" | "score",
) =>
  rows.length
    ? Math.round(
        (rows.reduce((n, r) => n + r[key], 0) * 10) /
          rows.length /
          (key === "duration" ? 1000 : 1),
      ) / 10
    : null;
const languages = (r: Row) => (r.language === "en" ? "English" : "Dari — دری");
const modes = (r: Row) =>
  ({
    letter: "Letter Strike",
    word: "Word Strike",
    sentence: "Sentence Strike",
  })[r.mode] || "Progressive";
type Cell = string | number | null;
export type Panel = { title: string; columns: string[]; rows: Cell[][] };
export function range(p: URLSearchParams, now = Date.now()) {
  const today = Date.parse(iso(now)),
    period = p.get("period") || "7";
  let end = today + day,
    start = today;
  if (period === "Yesterday") {
    start -= day;
    end -= day;
  } else if (period === "Custom") {
    start = Date.parse(p.get("from") || "");
    end = Date.parse(p.get("to") || "") + day;
  } else if (period === "All time") start = today - retention * day;
  else if (period === "12 months") {
    const date = new Date(end);
    date.setUTCFullYear(date.getUTCFullYear() - 1);
    start = +date;
  } else if (["7", "30", "90"].includes(period))
    start -= day * (Number(period) - 1);
  if (!(start < end && end <= today + day && end - start <= 3660 * day))
    return null;
  return {
    start,
    end,
    previous: period === "All time" ? start : start - (end - start),
  };
}
export function report(p: URLSearchParams) {
  const now = Date.now(),
    dates = range(p, now);
  if (!dates) return null;
  const { start, end, previous } = dates;
  const d = db();
  const since = now - 86400000 * retention;
  const read = (a: number, b: number) =>
    d
      .prepare("SELECT t,data FROM events WHERE t>=? AND t<? ORDER BY t,rowid")
      .all(Math.max(a, since), b)
      .map((r) => ({ ...JSON.parse(String(r.data)), t: r.t }) as Row);
  const raw = read(previous, end);
  const countries = Array.from(
    new Set(raw.filter((r) => r.t >= start).map((r) => r.country)),
  ).sort();
  const mode = p.get("mode");
  const matchesMode = (r: Row) =>
    !mode || mode === "progressive" || r.mode === mode;
  function filter(rows: Row[]) {
    const base = rows.filter((r) =>
      (
        ["country", "source", "device", "language", "difficulty"] as const
      ).every((k) => !p.get(k) || r[k] === p.get(k)),
    );
    if (!mode || mode === "progressive") return base;
    const runs = new Set(base.filter((r) => r.mode === mode).map((r) => r.run));
    const visits = new Set(base.filter((r) => runs.has(r.run)).map((r) => r.s));
    return base.filter((r) => (r.run ? runs.has(r.run) : visits.has(r.s)));
  }
  const rows = filter(raw.filter((r) => r.t >= start));
  const old = filter(raw.filter((r) => r.t < start));
  const recent =
    end > now && previous <= now - 90000
      ? raw.filter((r) => r.t >= now - 90000)
      : read(now - 90000, now + 1);
  const live = filter(recent);
  // Resolve the latest state before filtering so a language change cannot
  // leave an active visitor in both languages.
  const visible = new Set(live);
  const active = group(recent, (r) => r.s)
    .map(([, rs]) => rs[rs.length - 1])
    .filter((r) => visible.has(r));
  const playing = active.filter(
    (r) => r.run && !["game_completed", "game_abandoned"].includes(r.name),
  );
  const first = new Map(
    d
      .prepare("SELECT v,min(t) AS t FROM events WHERE t>=? GROUP BY v")
      .all(since)
      .map((r) => [r.v, r.t]),
  );
  function returning(rs: Row[], from = start) {
    return group(rs, (r) => r.v).filter(
      ([id, list]) => Number(first.get(id)) < from || distinct(list, "s") > 1,
    ).length;
  }
  function summary(rs: Row[], from: number) {
    const games = events(rs, "game_started"),
      completed = events(rs, "game_completed");
    const started = new Set(games.map((r) => r.run));
    const visits = group(rs, (r) => r.s);
    const unique = distinct(rs),
      returns = returning(rs, from);
    return {
      "Page views": events(rs, "page_view").length,
      "Unique visitors": unique,
      Visits: visits.length,
      "Avg visit · s": visits.length
        ? Math.round(
            visits.reduce(
              (n, [, list]) => n + list[list.length - 1].t - list[0].t,
              0,
            ) /
              visits.length /
              1000,
          )
        : null,
      "Returning %": pct(returns, unique),
      "Games started": games.length,
      Completed: completed.length,
      "Avg play · s": mean(completed, "duration"),
      "Start %": pct(distinct(games, "s"), visits.length),
      "Completion %": pct(
        distinct(
          completed.filter((r) => started.has(r.run)),
          "run",
        ),
        games.length,
      ),
    };
  }
  const panels: Record<string, Panel[]> = {};
  function add(
    section: string,
    title: string,
    columns: string[],
    data: Cell[][],
  ) {
    (panels[section] ??= []).push({ title, columns, rows: data });
  }
  function distribution(
    section: string,
    title: string,
    rs: Row[],
    key: (r: Row) => string,
    unit: string,
    measure: (list: Row[]) => number = (list) => list.length,
  ) {
    const total = measure(rs);
    add(
      section,
      title,
      ["Category", unit, "Share %"],
      group(rs, key)
        .map(([label, list]) => [
          label,
          measure(list),
          pct(measure(list), total),
        ])
        .sort((a, b) => Number(b[1]) - Number(a[1])),
    );
  }
  const games = events(rows, "game_started"),
    finished = events(rows, "game_completed"),
    abandoned = events(rows, "game_abandoned");
  const targets = events(rows, "target_completed").filter(matchesMode);
  const count = (list: Row[]) => list.reduce((n, r) => n + r.count, 0);
  const section = "Gameplay";
  add(
    section,
    "Run outcomes",
    [
      "Started",
      "Completed",
      "Abandoned",
      "Avg wave",
      "Best wave",
      "WPM",
      "Accuracy %",
      "Score",
      "Targets",
      "Seconds",
    ],
    games.length || finished.length || abandoned.length
      ? [
          [
            games.length,
            finished.length,
            abandoned.length,
            mean(finished, "level"),
            finished.reduce<number | null>(
              (n, r) => Math.max(n || 0, r.level),
              null,
            ),
            mean(finished, "wpm"),
            mean(finished, "accuracy"),
            mean(finished, "score"),
            mean(finished, "targets"),
            mean(finished, "duration"),
          ],
        ]
      : [],
  );
  distribution(section, "Game languages", games, languages, "Starts");
  const langRows = group(games, languages).map(([label, list]) => {
    const players = new Set(list.map((r) => r.v));
    const ids = new Set(list.map((r) => r.run)),
      done = finished.filter((r) => ids.has(r.run));
    return [
      label,
      distinct(list),
      pct(distinct(list), distinct(games)),
      list.length,
      mean(done, "wpm"),
      mean(done, "accuracy"),
      mean(done, "duration"),
      pct(done.length, list.length),
      returning(rows.filter((r) => languages(r) === label && players.has(r.v))),
    ];
  });
  add(
    section,
    "Language comparison",
    [
      "Language",
      "Players",
      "Reach %",
      "Starts",
      "WPM",
      "Accuracy %",
      "Seconds",
      "Completion %",
      "Returning",
    ],
    langRows,
  );
  distribution(section, "Targets by type", targets, modes, "Cleared", count);
  distribution(section, "Difficulty", games, (r) => r.difficulty, "Starts");
  add(
    section,
    "Runs by target type",
    ["Type", "Language", "Cleared", "Runs", "Avg run WPM", "Run accuracy %"],
    group(targets, (r) => modes(r) + "|" + languages(r)).map(
      ([label, list]) => {
        const ids = new Set(list.map((r) => r.run)),
          done = finished.filter((r) => ids.has(r.run));
        return [
          ...label.split("|"),
          count(list),
          ids.size,
          mean(done, "wpm"),
          mean(done, "accuracy"),
        ];
      },
    ),
  );
  distribution(
    "Visitors",
    "Most visited pages",
    events(rows, "page_view"),
    (r) => r.page,
    "Views",
  );
  const returns = returning(rows);
  const visits = distinct(rows, "s");
  const newlySeen = new Set(
    rows.filter((r) => Number(first.get(r.v)) >= start).map((r) => r.v),
  );
  add(
    "Visitors",
    "Visit history",
    ["Category", "Visitors"],
    rows.length
      ? [
          ["New visitors", newlySeen.size],
          ["Returning", returns],
          ["New who returned", newlySeen.size + returns - distinct(rows)],
        ]
      : [],
  );
  for (const k of ["device", "browser", "os", "screen"] as const)
    distribution(
      "Devices",
      {
        device: "Device category",
        browser: "Browser",
        os: "Operating system",
        screen: "Screen width",
      }[k],
      rows,
      (r) => r[k],
      "Visits",
      (rs) => distinct(rs, "s"),
    );
  add(
    "Geography",
    "Countries",
    ["Country", "Visitors", "Visits", "Games", "Visit share %", "Source"],
    group(rows, (r) => r.country)
      .map(([label, list]) => [
        label,
        distinct(list),
        distinct(list, "s"),
        events(list, "game_started").length,
        pct(distinct(list, "s"), visits),
        [
          ...new Set(
            list.map((r) =>
              r.country === "Unknown"
                ? "Unavailable"
                : r.countrySource === "estimate"
                  ? "Time zone estimate"
                  : "Hosting provider",
            ),
          ),
        ].join(" / "),
      ])
      .sort((a, b) => Number(b[1]) - Number(a[1])),
  );
  for (const k of ["source", "campaign", "referral"] as const)
    add(
      "Traffic Sources",
      {
        source: "Acquisition",
        campaign: "UTM tags",
        referral: "Referral domains",
      }[k],
      ["Source", "Visitors", "Visits", "Starts", "Start %"],
      group(
        rows.filter((r) => r[k]),
        (r) => r[k],
      ).map(([label, list]) => {
        const starts = events(list, "game_started");
        return [
          label,
          distinct(list),
          distinct(list, "s"),
          starts.length,
          pct(distinct(starts, "s"), distinct(list, "s")),
        ];
      }),
    );
  const funnel = [0, 0, 0, 0, 0, 0];
  for (const [, list] of group(rows, (r) => r.s)) {
    funnel[0]++;
    let best = 0;
    for (const [, run] of group(
      list.filter((r) => r.run),
      (r) => r.run,
    )) {
      if (!events(run, "game_started").length) continue;
      let stage = 1;
      if (events(run, "first_target_completed").length) {
        stage++;
        if (events(run, "wave_completed").length) {
          stage++;
          const done = events(run, "game_completed")[0];
          if (done) {
            stage++;
            if (
              list.some(
                (r) =>
                  r.name === "game_restarted" &&
                  r.t >= done.t &&
                  r.run !== done.run,
              )
            )
              stage++;
          }
        }
      }
      best = Math.max(best, stage);
    }
    for (let j = 1; j <= best; j++) funnel[j]++;
  }
  add(
    "Engagement",
    "Visit funnel",
    ["Stage", "Visits", "Advanced %", "Lost %"],
    rows.length
      ? [
          "Visit",
          "Start",
          "First target",
          "First wave",
          "Game over",
          "Restart",
        ].map((label, i) => [
          label,
          funnel[i],
          i ? pct(funnel[i], funnel[i - 1]) : null,
          i ? pct(funnel[i - 1] - funnel[i], funnel[i - 1]) : null,
        ])
      : [],
  );
  const interval = p.get("interval");
  const bucket = (t: number) => {
    const date = new Date(iso(t));
    if (interval === "Monthly") date.setUTCDate(1);
    if (interval === "Weekly")
      date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    return iso(+date);
  };
  const timeline = new Map<string, Row[]>();
  if (rows.length)
    for (
      let t =
        p.get("period") === "All time"
          ? Date.parse(iso(rows[0].t))
          : Math.max(start, Date.parse(iso(since)));
      t < end;
      t += day
    )
      timeline.set(bucket(t), []);
  for (const r of rows) timeline.get(bucket(r.t))?.push(r);
  const series = [...timeline].map(([date, list]) => {
    const starts = events(list, "game_started"),
      en = starts.filter((r) => r.language === "en").length;
    return [
      date,
      distinct(list),
      distinct(list, "s"),
      starts.length,
      en,
      starts.length - en,
      events(list, "page_view").length,
      events(list, "game_completed").length,
    ];
  });
  add(
    "Overview",
    "Activity",
    [
      "UTC",
      "Visitors",
      "Visits",
      "Games",
      "English",
      "Dari",
      "Page views",
      "Completed",
    ],
    series,
  );
  const retentionRows: Cell[][] = [];
  let prior = new Set<string>();
  for (const [date, list] of timeline) {
    const current = new Set(list.map((r) => r.v));
    if (prior.size)
      retentionRows.push([
        date,
        pct([...prior].filter((v) => current.has(v)).length, prior.size),
      ]);
    prior = current;
  }
  add(
    "Visitors",
    "Returned from prior interval",
    ["UTC", "Retention %"],
    retentionRows,
  );
  const real = "Live";
  add(
    real,
    "Last 90 seconds",
    ["Visitors", "Players", "Active games", "Starts", "Completions"],
    [
      [
        distinct(active),
        distinct(playing),
        playing.length,
        events(live, "game_started").length,
        events(live, "game_completed").length,
      ],
    ],
  );
  distribution(real, "Live languages", active, languages, "Visits");
  distribution(real, "Live modes", playing, () => "Progressive", "Games");
  distribution(
    real,
    "Recent targets",
    events(live, "target_completed").filter(matchesMode),
    modes,
    "Cleared",
    count,
  );
  return {
    current: summary(rows, start),
    previous:
      previous === start || previous < since ? null : summary(old, previous),
    historyLimited: start < since,
    unavailable: end <= since,
    panels,
    countries,
    retention,
    enabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true",
    geo: !!process.env.ANALYTICS_COUNTRY_HEADER,
    tags: !!process.env.NEXT_PUBLIC_ANALYTICS_TAGS?.trim(),
  };
}
export type Report = NonNullable<ReturnType<typeof report>>;
