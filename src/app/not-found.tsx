"use client";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { useI18n } from "@/hooks/useI18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="shell">
      <main className="ts-page-container journal">
        <header>
          <p className="eyeline">404</p>
          <h1>{t("missing")}</h1>
          <Link href="/" className="ts-btn ts-btn-primary">{t("backHome")}</Link>
        </header>
      </main>
      <Footer />
    </div>
  );
}
