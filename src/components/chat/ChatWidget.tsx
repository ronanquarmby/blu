"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

type ChatBubble = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const SESSION_KEY = "blu.chat.sessionId";
const OPENING: ChatBubble = {
  id: "opening",
  role: "assistant",
  content:
    "Hi — I’m Sam at Blu. I can help with products, shipping, warranty, or checking an order if you share the email on the order and your order number (or BLU- reference).",
};

function readSafeArea(side: "left" | "right") {
  const probe = document.createElement("div");
  probe.style.position = "fixed";
  probe.style.visibility = "hidden";
  probe.style.paddingLeft = `env(safe-area-inset-${side})`;
  document.body.appendChild(probe);
  const value = Number.parseFloat(getComputedStyle(probe).paddingLeft);
  probe.remove();
  return Number.isFinite(value) ? value : 0;
}

function linkify(text: string) {
  const parts = text.split(/(\/[a-z0-9\-/_]+)/gi);
  return parts.map((part, i) => {
    if (part.startsWith("/") && part.length > 1 && !part.startsWith("//")) {
      const href = part.replace(/[.,)]+$/, "");
      const trailing = part.slice(href.length);
      return (
        <span key={`${part}-${i}`}>
          <Link href={href} className="underline underline-offset-2 text-blu-teal">
            {href}
          </Link>
          {trailing}
        </span>
      );
    }
    return <span key={`${i}-${part.slice(0, 8)}`}>{part}</span>;
  });
}

export function ChatWidget() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatBubble[]>([OPENING]);
  const [mounted, setMounted] = useState(false);
  const [frame, setFrame] = useState({ compact: true, height: 420, width: 320, left: 12 });
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      const viewport = window.visualViewport;
      const visibleW = viewport?.width ?? window.innerWidth;
      const visibleH = viewport?.height ?? window.innerHeight;
      const offsetLeft = viewport?.offsetLeft ?? 0;
      const compact = visibleW < 768;
      const gutter = 12;
      const safeLeft = readSafeArea("left");
      const safeRight = readSafeArea("right");
      const available = visibleW - gutter * 2 - safeLeft - safeRight;
      const width = Math.min(compact ? available : 380, available);
      const left = compact
        ? offsetLeft + gutter + safeLeft
        : offsetLeft + Math.max(gutter, visibleW - width - 24 - safeRight);
      const reserved = compact ? 108 : 120;
      setFrame({
        compact,
        width: Math.max(0, Math.floor(width)),
        left: Math.max(0, Math.floor(left)),
        height: Math.max(240, Math.min(visibleH - reserved, compact ? visibleH * 0.7 : 560)),
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    try {
      setSessionId(sessionStorage.getItem(SESSION_KEY));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, open, loading, reduceMotion]);

  useEffect(() => {
    if (open && !frame.compact) inputRef.current?.focus();
  }, [open, frame.compact]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    const userBubble: ChatBubble = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userBubble]);
    setLoading(true);

    try {
      const history = [...messages, userBubble]
        .filter((m) => m.id !== "opening")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: text,
          history: history.slice(0, -1),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Could not send message");
      }
      if (data.sessionId) {
        setSessionId(data.sessionId);
        try {
          sessionStorage.setItem(SESSION_KEY, data.sessionId);
        } catch {
          /* ignore */
        }
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: String(data.reply ?? ""),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: "assistant",
          content:
            "Sorry — I couldn’t reply just then. Try again in a moment, or reach us on /contact.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const widget = (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed z-[80] flex min-w-0 max-w-none flex-col overflow-hidden rounded-2xl border border-blu-border bg-white shadow-2xl"
            style={{
              left: frame.left,
              right: "auto",
              width: frame.width,
              maxWidth: frame.width,
              boxSizing: "border-box",
              bottom: frame.compact
                ? "calc(4.75rem + env(safe-area-inset-bottom, 0px))"
                : 96,
              height: frame.height,
              maxHeight: frame.height,
            }}
            role="dialog"
            aria-label="Chat with Blu"
          >
            <header className="flex min-w-0 items-center justify-between gap-3 border-b border-blu-border bg-[#F4F7FA] px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-blu-deep">Sam at Blu</p>
                <p className="text-xs text-blu-muted">Usually replies in a few seconds</p>
              </div>
              <button
                type="button"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-blu-muted hover:bg-white hover:text-blu-deep"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path
                    d="M3 3l8 8M11 3L3 11"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </header>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-md bg-blu-deep text-white"
                        : "rounded-bl-md bg-[#edf3f7] text-blu-deep"
                    }`}
                  >
                    {m.role === "assistant" ? linkify(m.content) : m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-[#edf3f7] px-3.5 py-2.5 text-sm text-blu-muted">
                    Sam is typing…
                  </div>
                </div>
              )}
              {error && (
                <p className="text-xs text-red-700" role="alert">
                  {error}
                </p>
              )}
              <div ref={bottomRef} />
            </div>

            <form
              className="border-t border-blu-border p-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <label className="sr-only" htmlFor="blu-chat-input">
                Message
              </label>
              <div className="flex min-w-0 items-end gap-2">
                <textarea
                  id="blu-chat-input"
                  ref={inputRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send();
                    }
                  }}
                  placeholder="Ask about products, orders, warranty…"
                  className="max-h-28 min-h-[2.75rem] w-0 min-w-0 flex-1 resize-none rounded-xl border border-blu-border bg-white px-3 py-2 text-base text-blu-deep outline-none focus:border-blu-teal sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="rounded-xl bg-blu-teal px-3 py-2 text-sm font-medium text-white hover:bg-[#0a6a86] disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with Blu"}
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-[80] flex h-12 cursor-pointer items-center gap-2 rounded-full bg-blu-deep px-4 text-sm font-medium text-white shadow-lg hover:bg-[#033445] sm:h-14 sm:px-5 sm:right-6"
        whileHover={reduceMotion ? undefined : { scale: 1.03 }}
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      >
        <span className="flex h-2 w-2 rounded-full bg-blu-teal" aria-hidden />
        {open ? "Hide chat" : "Chat with Blu"}
      </motion.button>
    </>
  );

  if (mounted) return createPortal(widget, document.body);
  return widget;
}
