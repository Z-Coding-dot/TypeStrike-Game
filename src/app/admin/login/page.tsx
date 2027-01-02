import Link from "next/link";
import { redirect } from "next/navigation";
import { authorized, configured, limited, signIn } from "@/lib/db";
import "../dashboard.css";
export const metadata = { robots: { index: false } };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await authorized()) redirect("/admin");
  const { error } = await searchParams;
  async function login(form: FormData) {
    "use server";
    if (limited("login", 8, 300000)) redirect("/admin/login?error=limit");
    if (await signIn(form)) redirect("/admin");
    redirect("/admin/login?error=invalid");
  }
  return (
    <main className="insight login" dir="ltr">
      <form action={login}>
        <small>TYPESTRIKE / OWNER</small>
        <h1>Analytics Dashboard</h1>
        {configured ? (
          <>
            <label>
              Username
              <input autoComplete="username" name="username" required />
            </label>
            <label>
              Password
              <input
                autoComplete="current-password"
                type="password"
                name="password"
                required
              />
            </label>
            {error && (
              <p role="alert">
                {error === "limit"
                  ? "Too many attempts. Try again in five minutes."
                  : "Invalid credentials."}
              </p>
            )}
            <button>Sign in</button>
          </>
        ) : (
          <p>Owner access is not configured.</p>
        )}
        <Link href="/">Return to TypeStrike</Link>
      </form>
    </main>
  );
}
