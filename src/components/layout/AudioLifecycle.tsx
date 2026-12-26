"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gameAudio } from "@/game/systems/AudioController";

/**
 * Route-level safety net: even if a game component is cached or unmounts in an
 * unusual order, leaving a route always cancels speech and stops every effect.
 */
export function AudioLifecycle() {
  const pathname = usePathname();

  useEffect(() => {
    gameAudio.stopAll();

    const stop = () => gameAudio.stopAll();
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") stop();
    };

    // Browsers differ in which unload event fires last; cover every path so a
    // queued or in-flight utterance cannot keep speaking after leaving the tab.
    window.addEventListener("pagehide", stop);
    window.addEventListener("beforeunload", stop);
    window.addEventListener("freeze", stop);
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("beforeunload", stop);
      window.removeEventListener("freeze", stop);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      gameAudio.stopAll();
    };
  }, [pathname]);

  return null;
}
