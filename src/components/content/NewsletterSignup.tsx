"use client";

import { useState } from "react";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");

  return (
    <form
      className="mt-4 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!email.includes("@")) {
          setStatus("error");
          return;
        }
        setStatus("ok");
        setEmail("");
      }}
    >
      <label className="sr-only" htmlFor="newsletter-email">
        Email
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        className="w-full rounded-[var(--rde-radius)] border border-white/20 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/40"
      />
      <button
        type="submit"
        className="w-full rounded-[var(--rde-radius)] bg-white px-3 py-2.5 text-sm font-medium text-blu-deep hover:bg-blu-pale"
      >
        Subscribe
      </button>
      {status === "ok" && (
        <p className="text-xs text-white/70">Thanks — newsletter backend pending configuration.</p>
      )}
      {status === "error" && (
        <p className="text-xs text-red-200">Enter a valid email address.</p>
      )}
    </form>
  );
}
