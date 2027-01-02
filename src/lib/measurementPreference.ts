import { useSyncExternalStore } from "react";

const key = "ts-measurement";
const change = "typestrike:measurement";
let fallback: string | null = null;

function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener("storage", listener);
  };
}

function preference() {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true") return "disabled";
  if (
    navigator.doNotTrack === "1" ||
    ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
  )
    return "blocked";
  let choice = fallback;
  try {
    choice ??= localStorage.getItem(key);
  } catch {
    // Keep the preference in memory if storage is unavailable.
  }
  if (choice === "off" || choice === "on") return choice;
  return process.env.NEXT_PUBLIC_ANALYTICS_OPT_IN === "true" ? "off" : "on";
}

export function useMeasurementPreference() {
  return useSyncExternalStore(subscribe, preference, () => "disabled");
}

export function setMeasurementPreference(enabled: boolean) {
  fallback = enabled ? "on" : "off";
  try {
    localStorage.setItem(key, fallback);
    fallback = null;
  } catch {
    // A denied write should still apply in the current tab.
  }
  window.dispatchEvent(new Event(change));
}
