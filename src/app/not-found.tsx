"use client";
import Link from "@/components/layout/FlightLink";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useI18n } from "@/hooks/useI18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="shell">
      <Header />
      <main className="ts-page-container journal lost">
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
