"use client";

import { useState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { frostedInputCls } from "@/components/ui/FrostedSelect";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setStatus("sending");
        const data = new FormData(e.currentTarget);
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: data.get("name"),
              email: data.get("email"),
              phone: data.get("phone"),
              subject: data.get("subject"),
              message: data.get("message"),
            }),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error ?? "Could not send message.");
          setStatus("sent");
          e.currentTarget.reset();
        } catch (err) {
          setStatus("error");
          setError(err instanceof Error ? err.message : "Could not send message.");
        }
      }}
    >
      <label className="block text-sm">
        <span className="text-blu-muted">Name</span>
        <input name="name" required className={`mt-1.5 ${frostedInputCls}`} />
      </label>
      <label className="block text-sm">
        <span className="text-blu-muted">Email</span>
        <input name="email" type="email" required className={`mt-1.5 ${frostedInputCls}`} />
      </label>
      <label className="block text-sm">
        <span className="text-blu-muted">Phone (optional)</span>
        <input name="phone" type="tel" className={`mt-1.5 ${frostedInputCls}`} />
      </label>
      <label className="block text-sm">
        <span className="text-blu-muted">Subject (optional)</span>
        <input name="subject" className={`mt-1.5 ${frostedInputCls}`} />
      </label>
      <label className="block text-sm">
        <span className="text-blu-muted">Message</span>
        <textarea
          name="message"
          required
          rows={5}
          className={`mt-1.5 resize-y ${frostedInputCls}`}
        />
      </label>
      <PrimaryButton type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}
      </PrimaryButton>
      {status === "sent" && (
        <p className="text-sm text-blu-teal">
          Thanks — your message has been sent. We’ll get back to you soon.
        </p>
      )}
      {status === "error" && error && (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
