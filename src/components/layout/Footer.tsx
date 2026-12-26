"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSelector } from "@/components/settings/LanguageSelector";
import { useI18n } from "@/hooks/useI18n";

export function Footer() {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <footer data-testid="site-footer" className="ts-site-footer">
      <div className="ts-page-container foot">
        <Link href="/" dir="ltr" aria-label="TypeStrike" className="wordmark">
          <svg viewBox="0 0 40 40" width="36" aria-hidden="true">
            <path fill="currentColor" d="M2 6h37l-5 8H21L10 35H1l11-21H2zM24 18h9l-9 17h-9z"/>
          </svg>
          <span>Type<b>Strike</b></span>
        </Link>
        <nav aria-label="Main navigation">
          {(["home","game","about","settings","dashboard"] as const).map((key,i) => {
            const href = ["/","/game","/about","/settings","/admin"][i];
            return <Link key={href} href={href} prefetch={key === "dashboard" ? false : undefined}
              aria-current={pathname === href ? "page" : undefined}>{t(key)}</Link>;
          })}
        </nav>
        <LanguageSelector compact />
      </div>
    </footer>
  );
}
