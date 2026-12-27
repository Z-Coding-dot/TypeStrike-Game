"use client";

import Link from "@/components/layout/FlightLink";
import { ArrowUp, ShieldCheck } from "lucide-react";
import { Mark } from "./Mark";
import { useI18n } from "@/hooks/useI18n";

export function Footer() {
  const { t, language } = useI18n();
  const fa = language === "fa-AF";
  return (
    <footer data-testid="site-footer" className="ts-site-footer">
      <div className="ts-page-container site-end">
        <div className="footer-brand">
          <Link href="/" className="wordmark" dir="ltr"><Mark />TypeStrike</Link>
          <p>{t("heroKicker")}</p>
        </div>
        <div className="footer-links">
          <Link href="/#practice">{fa ? "تمرین" : "Practice"}</Link>
          <Link href="/about">{t("howToPlay")}</Link>
          <Link href="/admin" prefetch={false}><ShieldCheck size={16}/>{t("dashboard")}</Link>
        </div>
        <a className="to-top" href="#top" aria-label={fa ? "بالای صفحه" : "Back to top"}><ArrowUp size={20}/></a>
      </div>
    </footer>
  );
}
