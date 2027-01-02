export const names = [
  "session_started",
  "page_view",
  "heartbeat",
  "game_started",
  "game_completed",
  "game_abandoned",
  "game_restarted",
  "first_target_completed",
  "target_completed",
  "wave_completed",
  "language_selected",
  "mode_selected",
  "difficulty_selected",
] as const;
export const choices = {
  page: ["/", "/game", "/settings", "/about"],
  language: ["en", "fa-AF"],
  mode: ["progressive", "letter", "word", "sentence"],
  difficulty: ["Automatic"],
  device: ["Mobile", "Desktop", "Tablet"],
  screen: ["<640", "640–1023", "1024–1439", "1440+"],
  browser: ["Chrome", "Edge", "Firefox", "Safari", "Other"],
  os: ["Android", "iOS", "Windows", "macOS", "Linux", "Other"],
  source: ["Direct", "Search", "Social", "Referral", "Campaign"],
};
export type EventName = (typeof names)[number];
export type Reading = {
  id: string;
  v: string;
  s: string;
  run: string;
  name: EventName;
  level: number;
  score: number;
  targets: number;
  duration: number;
  wpm: number;
  accuracy: number;
  count: number;
  campaign: string;
  referral: string;
} & Record<keyof typeof choices, string>;
export type Row = Reading & {
  t: number;
  country: string;
  countrySource?: "provider" | "estimate" | "unavailable";
};
export const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export function valid(e: Reading) {
  if (!e || typeof e !== "object" || !names.includes(e.name)) return false;
  const ids = [e.id, e.v, e.s];
  if (e.run || /^(game_|first_|target_|wave_|mode_|difficulty_)/.test(e.name))
    ids.push(e.run);
  return (
    typeof e.run === "string" &&
    ids.every((x) => typeof x === "string" && uuid.test(x)) &&
    Object.entries(choices).every(([k, values]) =>
      values.includes(e[k as keyof typeof choices]),
    ) &&
    [e.level, e.score, e.targets, e.duration, e.wpm, e.accuracy, e.count].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e10,
    ) &&
    e.accuracy <= 100 &&
    [e.campaign, e.referral].every(
      (x) =>
        typeof x === "string" && x.length <= 160 && /^[a-z0-9_. /-]*$/i.test(x),
    ) &&
    Object.keys(e).length === 23
  );
}
