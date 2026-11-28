"use client";

export function SocialLinks({ tone = "light" }: { tone?: "light" | "dark" }) {
  const isDark = tone === "dark";

  return (
    <div className={`flex items-center gap-4 ${isDark ? "text-blu-deep/70" : "text-white/70"}`}>
      <SocialButton label="Instagram" isDark={isDark}>
        <InstagramIcon />
      </SocialButton>
      <SocialButton label="YouTube" isDark={isDark}>
        <YouTubeIcon />
      </SocialButton>
      <SocialButton label="Facebook" isDark={isDark}>
        <FacebookIcon />
      </SocialButton>
    </div>
  );
}

function SocialButton({
  label,
  children,
  isDark,
}: {
  label: string;
  children: React.ReactNode;
  isDark: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={`${label} (link pending)`}
      className={
        isDark
          ? "inline-flex h-9 w-9 items-center justify-center rounded-full border border-blu-deep/20 hover:border-blu-deep/45 hover:text-blu-deep"
          : "inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:border-white/40 hover:text-white"
      }
      title="Social link pending configuration"
    >
      {children}
    </button>
  );
}

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2.5" y="6" width="19" height="12" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 9.5v5l5-2.5-5-2.5Z" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.5l.5-3H13v-2c0-.6.4-1 1-1Z"
        fill="currentColor"
      />
    </svg>
  );
}
