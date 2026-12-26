"use client";

import type { ReactNode } from "react";

export type AdPlacement = "sidebar-left" | "sidebar-right" | "bottom" | "content";

export interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
  children?: ReactNode;
}

const SLOT_HEIGHT: Record<AdPlacement, number> = {
  "sidebar-left": 240,
  "sidebar-right": 240,
  bottom: 96,
  content: 128,
};

const VISIBILITY: Record<AdPlacement, string> = {
  "sidebar-left": "hidden lg:flex",
  "sidebar-right": "hidden lg:flex",
  bottom: "flex",
  content: "flex",
};

export function AdSlot({ placement, children, className = "" }: AdSlotProps) {
  if (!children) return null;
  const height = SLOT_HEIGHT[placement];

  return (
    <aside
      data-testid={`ad-${placement}`}
      className={[
        "ts-ad-slot w-full max-w-full overflow-hidden",
        VISIBILITY[placement],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ height, minHeight: height }}
    >
      {children}
    </aside>
  );
}
