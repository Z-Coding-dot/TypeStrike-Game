"use client";

import { Mark } from "./Mark";
import Link from "@/components/layout/FlightLink";
import { usePathname } from "next/navigation";
import { LanguageSelector } from "@/components/settings/LanguageSelector";
import { useI18n } from "@/hooks/useI18n";

export function Header() {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <header id="top" data-testid="site-header" className="ts-site-header">
      <div className="ts-page-container mast">
        <Link href="/" dir="ltr" aria-label="TypeStrike" className="wordmark">
          <Mark />
          <span>Type<b>Strike</b></span>
        </Link>
        <nav aria-label="Main navigation">
          {(["home","game","about","settings"] as const).map((key,i) => {
            const href = ["/","/game","/about","/settings"][i];
            return <Link key={href} href={href}
              aria-current={pathname === href ? "page" : undefined}>{t(key)}</Link>;
          })}
        </nav>
        <LanguageSelector compact />
      </div>
    </header>
  );
}
