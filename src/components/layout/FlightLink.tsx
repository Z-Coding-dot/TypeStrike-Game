"use client";

import Link, { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import type { ComponentProps } from "react";
import { LaunchLoader } from "@/components/game/LaunchLoader";

function PendingFlight() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(
    <div className="route-loader"><LaunchLoader /></div>, document.body
  ) : null;
}

export default function FlightLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<PendingFlight /></Link>;
}
