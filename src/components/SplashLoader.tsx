"use client";

import { useEffect, useState } from "react";
import { useSiteData } from "./SiteDataProvider";

const SESSION_KEY = "anl_splash_shown_v1";

export function SplashLoader() {
  const { db } = useSiteData();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!db.general.splashAnimationEnabled) return;
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 680);

    return () => window.clearTimeout(timer);
  }, [db.general.splashAnimationEnabled]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="anl-splash-overlay pointer-events-none fixed inset-0 z-[120] flex items-center justify-center bg-white"
    >
      <img
        src="/images/anl/01-logo/anl-otomotiv-logo-seffaf.png"
        alt="ANL Otomotiv"
        className="anl-splash-logo h-auto w-56 object-contain sm:w-72"
      />
    </div>
  );
}
