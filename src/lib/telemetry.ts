import { useGameStore } from "@/stores/gameStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { choices, uuid, type Reading, type EventName } from "./events";
import type { TargetKind, GameResult } from "@/types/game";
import { getTimezone } from "countries-and-timezones";

function countryEstimate() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const countries = getTimezone(zone)?.countries;
    if (countries?.length === 1) return countries[0];
  } catch {
    // A browser may hide its time zone.
  }
  return "";
}

// randomUUID is unavailable on insecure LAN origins used for mobile previews.
function anonymousId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

let estimate = "";

let visit = "",
  visitor = "",
  run = "",
  page = "",
  language = "",
  last = 0;
const pending: Reading[] = [];
const counts = { letter: 0, word: 0, sentence: 0 };
let first = true;
function environment() {
  const ua = navigator.userAgent;
  const tablet =
    /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const device = tablet ? "Tablet" : /Mobile/i.test(ua) ? "Mobile" : "Desktop";
  const os = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad/.test(ua) || (tablet && /Macintosh/.test(ua))
      ? "iOS"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Other";
  const browser = /Edg/.test(ua)
    ? "Edge"
    : /Firefox|FxiOS/.test(ua)
      ? "Firefox"
      : /Chrome|CriOS/.test(ua)
        ? "Chrome"
        : /Safari/.test(ua)
          ? "Safari"
          : "Other";
  const screen =
    choices.screen[
      Number(innerWidth >= 640) +
        Number(innerWidth >= 1024) +
        Number(innerWidth >= 1440)
    ];
  const host = document.referrer ? new URL(document.referrer).hostname : "";
  const referral = host === location.hostname ? "" : host;
  const params = new URLSearchParams(location.search);
  const allowed = (process.env.NEXT_PUBLIC_ANALYTICS_TAGS || "")
    .split(",")
    .filter(Boolean);
  const tags = ["source", "medium", "campaign", "term", "content"].map((k) =>
    params.get("utm_" + k),
  );
  const campaign = tags
    .map((x) => (x && allowed.includes(x) ? x : "-"))
    .join("/");
  const source = tags.some(Boolean)
    ? "Campaign"
    : !referral
      ? "Direct"
      : /(^|\.)(google|bing|duckduckgo|yahoo)\./.test(referral)
        ? "Search"
        : /(^|\.)(instagram|facebook|twitter|linkedin|x|tiktok|reddit|youtube|t\.co)\./.test(
              referral + ".",
            )
          ? "Social"
          : "Referral";
  return {
    os,
    device,
    browser,
    screen,
    source,
    campaign:
      campaign.length <= 160 && /^[a-z0-9_./-]+$/i.test(campaign)
        ? campaign
        : "",
    referral: allowed.includes(referral) ? referral : "",
  };
}
let context: ReturnType<typeof environment>;
function emit(
  name: EventName,
  mode = "progressive",
  count = 0,
  result?: GameResult,
) {
  if (!visit || !page) return;
  const stats = useGameStore.getState().stats;
  pending.push({
    ...context,
    name,
    page,
    mode,
    count,
    language,
    difficulty: "Automatic",
    id: anonymousId(),
    s: visit,
    v: visitor,
    run,
    level: result?.highestLevel ?? stats.level,
    targets: result?.targetsCompleted ?? stats.targetsCompleted,
    score: result?.score ?? stats.score,
    accuracy: result?.accuracy ?? stats.accuracy,
    wpm: Math.round(result?.averageWpm ?? stats.wpm),
    duration: Math.round(result?.durationMs ?? stats.elapsedMs),
  });
}
function flush() {
  if (!pending.length) return;
  const body = JSON.stringify(pending.splice(0, 20));
  void fetch("/api/events", {
    method: "POST",
    body,
    credentials: "omit",
    keepalive: true,
    referrerPolicy: "no-referrer",
    headers: {
      "Content-Type": "application/json",
      ...(estimate ? { "X-TypeStrike-Country": estimate } : {}),
    },
  }).catch(() => {});
}
function targets() {
  for (const kind of Object.keys(counts) as TargetKind[]) {
    if (counts[kind]) emit("target_completed", kind, counts[kind]);
    counts[kind] = 0;
  }
}
export function endRun(result?: GameResult) {
  if (!run) return;
  try {
    targets();
    emit(
      result ? "game_completed" : "game_abandoned",
      "progressive",
      0,
      result,
    );
    flush();
  } catch {
  } finally {
    run = "";
  }
}
export function startRun(lang: string, restart = false) {
  if (!visit || !page) return;
  try {
    endRun();
    language = lang;
    run = anonymousId();
    first = true;
    if (restart) emit("game_restarted");
    emit("game_started");
    emit("mode_selected");
    emit("difficulty_selected");
    flush();
  } catch {}
}
export function cleared(kind: TargetKind) {
  if (!run) return;
  counts[kind]++;
  if (first) {
    first = false;
    try {
      emit("first_target_completed", kind);
    } catch {}
  }
}
export function wave() {
  try {
    targets();
    emit("wave_completed");
    flush();
  } catch {}
}
export function stopMeasurement() {
  visit = visitor = run = page = estimate = "";
  pending.length = 0;
  counts.letter = counts.word = counts.sentence = 0;
  try {
    localStorage.removeItem("ts-visitor");
    localStorage.removeItem("ts-until");
  } catch {
    // Storage can be disabled by the browser.
  }
}
export function observe(path: string) {
  if (
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true" ||
    navigator.doNotTrack === "1" ||
    ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl) ||
    !choices.page.includes(path)
  ) {
    page = "";
    return;
  }
  try {
    const now = Date.now();
    const fresh = !visit || (!run && now - last > 1800000);
    if (fresh) {
      context = environment();
      estimate = countryEstimate();
      visitor = anonymousId();
      try {
        const saved = localStorage.getItem("ts-visitor");
        if (
          saved &&
          uuid.test(saved) &&
          Number(localStorage.getItem("ts-until")) > now
        )
          visitor = saved;
        else {
          localStorage.setItem("ts-visitor", visitor);
          localStorage.setItem("ts-until", String(now + 90 * 86400000));
        }
      } catch {}
      visit = anonymousId();
    }
    last = now;
    const changed = page !== path;
    page = path;
    language = useSettingsStore.getState().language;
    if (fresh) emit("session_started");
    if (fresh || changed) emit("page_view");
    flush();
    const stop = useSettingsStore.subscribe((state) => {
      if (language !== state.language) {
        language = state.language;
        try {
          emit("language_selected");
          flush();
        } catch {}
      }
    });
    const pulse = (event?: Event) => {
      try {
        if (document.hidden) {
          if (!event) return;
          targets();
          emit("heartbeat");
          flush();
          return;
        }
        if (!run && Date.now() - last > 1800000) {
          visit = anonymousId();
          emit("session_started");
          emit("page_view");
        }
        last = Date.now();
        targets();
        emit("heartbeat");
        flush();
      } catch {}
    };
    const timer = setInterval(pulse, 30000);
    const hide = (event: PageTransitionEvent) => {
      if (!event.persisted) {
        if (run) endRun();
        else
          try {
            emit("heartbeat");
            flush();
          } catch {}
      }
    };
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", pulse);
    return () => {
      stop();
      clearInterval(timer);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", pulse);
    };
  } catch {
    visit = "";
  }
}
