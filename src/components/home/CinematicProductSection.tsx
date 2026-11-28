"use client";

import { TextReveal, ImageReveal } from "@/lib/rde";
import { PlaceholderMedia } from "@/components/media/PlaceholderMedia";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { FeatureIcon } from "@/components/ui/FeatureIcon";

type Feature = { id: string; label: string };

export function CinematicProductSection({
  id,
  eyebrow,
  heading,
  body,
  ctaHref,
  ctaLabel,
  mediaIds,
  features,
  tone = "light",
}: {
  id: string;
  eyebrow: string;
  heading: string;
  body: string;
  ctaHref: string;
  ctaLabel: string;
  mediaIds: string[];
  features?: Feature[];
  tone?: "light" | "mist";
}) {
  const bg = tone === "mist" ? "bg-[#e8eef3]" : "bg-blu-grey";

  return (
    <section id={id} className={`relative min-h-[100svh] ${bg}`}>
      <div className="blu-container-wide grid min-h-[100svh] items-center gap-10 py-20 lg:grid-cols-2 lg:gap-16">
        <div className="order-2 lg:order-1">
          <TextReveal>
            <p className="text-xs uppercase tracking-[0.18em] text-blu-muted">{eyebrow}</p>
          </TextReveal>
          <TextReveal delay={0.08}>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] tracking-[-0.02em] text-blu-deep max-w-[12ch]">
              {heading}
            </h2>
          </TextReveal>
          <TextReveal delay={0.14}>
            <p className="mt-5 max-w-[40ch] text-blu-muted text-base md:text-lg">{body}</p>
          </TextReveal>
          {features && features.length > 0 && (
            <TextReveal delay={0.18}>
              <div className="mt-8 flex flex-wrap gap-6">
                {features.map((f) => (
                  <FeatureIcon key={f.id} label={f.label} />
                ))}
              </div>
            </TextReveal>
          )}
          <TextReveal delay={0.22}>
            <div className="mt-10">
              <PrimaryButton href={ctaHref} size="lg">
                {ctaLabel}
              </PrimaryButton>
            </div>
          </TextReveal>
        </div>

        <div className="order-1 lg:order-2">
          <ImageReveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--rde-radius)] md:aspect-[5/6]">
              <PlaceholderMedia assetId={mediaIds[0]} className="absolute inset-0" />
              {mediaIds[1] && (
                <div className="absolute bottom-4 right-4 w-[38%] aspect-[3/4] overflow-hidden rounded-[var(--rde-radius)] shadow-xl border border-white/40">
                  <PlaceholderMedia assetId={mediaIds[1]} />
                </div>
              )}
            </div>
          </ImageReveal>
        </div>
      </div>
    </section>
  );
}
