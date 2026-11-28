"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "blu.analytics.session";

function getSessionId() {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return `s_${Date.now()}`;
  }
}

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  void fetch("/api/analytics/collect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
}

/** Anonymous storefront page-view + time-on-page tracking for admin analytics. */
export function SiteAnalytics() {
  const pathname = usePathname();
  const startedAt = useRef(Date.now());
  const sessionId = useRef("");

  useEffect(() => {
    sessionId.current = getSessionId();
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    startedAt.current = Date.now();
    const sid = sessionId.current || getSessionId();
    sessionId.current = sid;

    send({
      sessionId: sid,
      path: pathname,
      eventType: "page_view",
      referrer: document.referrer || null,
    });

    const heartbeat = window.setInterval(() => {
      const durationMs = Date.now() - startedAt.current;
      send({
        sessionId: sid,
        path: pathname,
        eventType: "page_heartbeat",
        durationMs,
      });
    }, 15000);

    const onLeave = () => {
      send({
        sessionId: sid,
        path: pathname,
        eventType: "page_leave",
        durationMs: Date.now() - startedAt.current,
      });
    };

    window.addEventListener("pagehide", onLeave);
    return () => {
      window.clearInterval(heartbeat);
      window.removeEventListener("pagehide", onLeave);
      onLeave();
    };
  }, [pathname]);

  return null;
}
