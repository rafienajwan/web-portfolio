"use client";

import { useSyncExternalStore } from "react";

export type Locale = "en" | "id";

const LOCALE_EVENT = "portfolio-locale-change";
const STORAGE_KEY = "portfolio-locale";

let switchTimer: number | null = null;
let settleFrame: number | null = null;

function subscribeLocale(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener(LOCALE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LOCALE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getLocaleSnapshot(): Locale {
  if (typeof document !== "undefined" && document.documentElement.dataset.locale === "id") {
    return "id";
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "id" || saved === "en") return saved;
  } catch {
    // Ignore restricted storage contexts.
  }
  return "en";
}

function getServerLocaleSnapshot(): Locale {
  return "en";
}

function commitLocale(nextLocale: Locale) {
  document.documentElement.dataset.locale = nextLocale;
  document.documentElement.lang = nextLocale;
  try {
    localStorage.setItem(STORAGE_KEY, nextLocale);
  } catch {
    // Ignore restricted storage contexts.
  }
  window.dispatchEvent(new Event(LOCALE_EVENT));
}

export function setDocumentLocale(nextLocale: Locale) {
  const current = getLocaleSnapshot();
  if (current === nextLocale) return;

  if (switchTimer !== null) {
    window.clearTimeout(switchTimer);
    switchTimer = null;
  }
  if (settleFrame !== null) {
    window.cancelAnimationFrame(settleFrame);
    settleFrame = null;
  }

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced) {
    delete document.documentElement.dataset.localeTransition;
    commitLocale(nextLocale);
    return;
  }

  document.documentElement.dataset.localeTransition = "out";

  switchTimer = window.setTimeout(() => {
    switchTimer = null;
    commitLocale(nextLocale);
    document.documentElement.dataset.localeTransition = "in";

    settleFrame = window.requestAnimationFrame(() => {
      settleFrame = window.requestAnimationFrame(() => {
        settleFrame = null;
        delete document.documentElement.dataset.localeTransition;
      });
    });
  }, 125);
}

export function useLocale(): Locale {
  return useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getServerLocaleSnapshot,
  );
}
