import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

let connection: DatabaseSync | undefined;
export const retention = Math.min(
  3650,
  Math.max(1, Math.floor(Number(process.env.ANALYTICS_DAYS) || 400)),
);
export function db() {
  if (connection) return connection;
  const d = new DatabaseSync(process.env.ANALYTICS_DB || "typestrike.sqlite");
  d.exec(`PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY,t INTEGER,v TEXT,s TEXT,name TEXT,data TEXT);
 CREATE INDEX IF NOT EXISTS by_time ON events(t);
 CREATE INDEX IF NOT EXISTS by_visitor ON events(v,t);
 CREATE TABLE IF NOT EXISTS owners(token TEXT PRIMARY KEY,expires INTEGER);
 CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,n INTEGER,until INTEGER);
 CREATE INDEX IF NOT EXISTS expiry ON limits(until);`);
  connection = d;
  return d;
}
export function limited(key: string, cap: number, ms = 60000) {
  const now = Date.now();
  db().prepare("DELETE FROM limits WHERE until<=?").run(now);
  const row = db()
    .prepare(
      "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n",
    )
    .get(key, now + ms);
  return Number(row?.n) > cap;
}
const digest = (value: string) => createHash("sha256").update(value).digest();
const { ADMIN_USERNAME: user, ADMIN_PASSWORD: password } = process.env;
export const configured = Boolean(user && password);
const key = (token: string) =>
  digest(JSON.stringify([token, user, password])).toString("hex");
export async function authorized() {
  const token = (await cookies()).get("ts_owner")?.value;
  return !!(
    configured &&
    token &&
    db()
      .prepare("SELECT 1 FROM owners WHERE token=? AND expires>?")
      .get(key(token), Date.now())
  );
}
export async function signOut() {
  const jar = await cookies();
  db()
    .prepare("DELETE FROM owners WHERE token=? OR expires<=?")
    .run(key(jar.get("ts_owner")?.value || ""), Date.now());
  jar.delete("ts_owner");
}
export async function signIn(form: FormData) {
  if (!user || !password) return false;
  const validUser = timingSafeEqual(
    digest(String(form.get("username"))),
    digest(user),
  );
  const validPassword = timingSafeEqual(
    digest(String(form.get("password"))),
    digest(password),
  );
  if (!validUser || !validPassword) return false;
  await signOut();
  const token = randomBytes(32).toString("hex");
  db()
    .prepare("INSERT INTO owners VALUES(?,?)")
    .run(key(token), Date.now() + 28800000);
  (await cookies()).set("ts_owner", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 28800,
  });
  return true;
}
