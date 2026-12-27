"use client";

import { useI18n } from "@/hooks/useI18n";

export function LaunchLoader() {
  const { language, t } = useI18n();
  const keys = language === "fa-AF" ? ["پ", "ی", "ت"] : ["T", "Y", "P"];
  return (
    <div className="launch-loader" role="status" aria-label={t("loading")}>
      <svg viewBox="0 0 240 132" aria-hidden="true" direction="ltr">
        {keys.map((key, i) => (
          <g key={key} transform={`translate(${64 + i * 56} 24)`} className={"salvo shot-" + i}>
            <g className="key-target">
              <rect x="-19" y="-19" width="38" height="38" rx="9" fill="#171e43" stroke="#59628e"/>
              <text y="7" textAnchor="middle" fill="white" fontSize="20">{key}</text>
            </g>
            <path className="burst" d="M-24 0h-9M24 0h9M-17 -17l-5 -5M17 -17l5 -5M-17 17l-5 5M17 17l5 5" stroke="#ffac86" strokeWidth="3"/>
          </g>
        ))}
        <g transform="translate(120 104)">
          {[-35,0,35].map((angle, i) => (
            <g key={angle} transform={`rotate(${angle})`} className={"salvo shot-" + i}>
              <path className="laser" d="M0 -23v-13" stroke="#97f2dc" strokeWidth="3" strokeLinecap="round"/>
            </g>
          ))}
          <g className="loader-pilot">
            <path fill="#97f2dc" d="M-5 8h10L0 27z"/>
            <path fill="#fff" d="M0 -24L9 -2l15 14L0 7l-24 5L-9 -2z"/>
            <path fill="#ff905c" d="M0 -24l4 12h-8zM-24 12l9 -9 3 6zM24 12l-9 -9 -3 6z"/>
            <path fill="#111734" d="M0 -10l5 12-5 -2-5 2z"/>
          </g>
        </g>
      </svg>
    </div>
  );
}
