import { redirect } from "next/navigation";
import { authorized, signOut } from "@/lib/db";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import "./dashboard.css";
export const metadata = { title: "Owner analytics", robots: { index: false } };
export default async function AdminPage() {
  if (!(await authorized())) redirect("/admin/login");
  async function logout() {
    "use server";
    await signOut();
    redirect("/admin/login");
  }
  return <AdminDashboard logout={logout} />;
}
