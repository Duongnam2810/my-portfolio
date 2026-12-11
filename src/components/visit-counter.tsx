"use client";

import * as React from "react";

const SESSION_KEY = "portfolio-visit-counted";

export default function VisitCounter({ locale = "vi" }: { locale?: "en" | "vi" }) {
  const [count, setCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    let alreadyCounted = false;

    try {
      alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // Fall back to GET if sessionStorage is unavailable.
      alreadyCounted = true;
    }

    const run = async () => {
      try {
        const response = await fetch("/api/visits", {
          method: alreadyCounted ? "GET" : "POST",
          cache: "no-store",
          keepalive: !alreadyCounted,
          signal: controller.signal,
        });
        if (!response.ok) return;

        const payload = (await response.json()) as { ok?: boolean; count?: unknown };
        if (payload.ok && typeof payload.count === "number" && Number.isFinite(payload.count)) {
          setCount(payload.count);
          if (!alreadyCounted) {
            try {
              sessionStorage.setItem(SESSION_KEY, "1");
            } catch {
              // Ignore storage quota / privacy mode errors.
            }
          }
        }
      } catch {
        // Ignore aborted or offline requests; hide counter gracefully.
      }
    };

    void run();
    return () => controller.abort();
  }, []);

  if (count === null) return null;

  const formatted = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(count);
  const unit = locale === "vi" ? "lượt truy cập" : count === 1 ? "visit" : "visits";

  return (
    <span className="mgn-visit-pill" aria-label={`${formatted} ${unit}`}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.2 10s2.8-5 7.8-5 7.8 5 7.8 5-2.8 5-7.8 5-7.8-5-7.8-5Z"
        />
        <circle cx="10" cy="10" r="2.3" />
      </svg>
      <span className="mgn-visit-num">{formatted}</span>
      <span>{unit}</span>
    </span>
  );
}
