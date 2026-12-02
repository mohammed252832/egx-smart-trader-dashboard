"use client";

import { useEffect } from "react";

export function AutoRefresh({ intervalMs = 600_000 }: { intervalMs?: number }) {
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") window.location.reload();
    }, intervalMs);
    return () => window.clearInterval(interval);
  }, [intervalMs]);

  return null;
}
