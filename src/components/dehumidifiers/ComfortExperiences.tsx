"use client";

import { useEffect, useRef } from "react";
import { TextReveal } from "@/lib/rde";

const chapters = [
  {
    id: "humidity",
    eyebrow: "Humidity control",
    headline: "Fresher air, every day.",
    copy: "Help reduce excess indoor humidity so rooms feel lighter, clearer and more comfortable to live in.",
    bg: "bg-[#F4F7FA]",
    text: "text-blu-deep",
    muted: "text-blu-muted",
    focus: "object-[70%_45%]",
    mediaSrc: "/assets/lifestyle/dehumidifier-comfort-less-damp.webp",
    playbackRate: 0.25,
  },
  {
    id: "mould",
    eyebrow: "Mould & mildew",
    headline: "Help protect the spaces you love.",
    copy: "By managing moisture, Blu helps prevent conditions that encourage mould and mildew — without overstated clinical claims.",
    bg: "bg-white",
    text: "text-blu-deep",
    muted: "text-blu-muted",
    focus: "object-[55%_50%]",
    mediaSrc: "/assets/lifestyle/dehumidifier-comfort-mould.gif",
    playbackRate: 0.25,
  },
  {
    id: "comfort",
    eyebrow: "Everyday comfort",
    headline: "A calmer indoor climate.",
    copy: "Especially valuable in humid or coastal homes where moisture is part of everyday living.",
    bg: "bg-[#022534]",
    text: "text-white",
    muted: "text-white/75",
    focus: "object-[72%_50%]",
    mediaSrc: "/assets/lifestyle/dehumidifier-comfort-everyday.jpg",
    playbackRate: 0.25,
  },
];

function isVideoSrc(src: string) {
  return /\.(webm|mp4|mov)(\?|$)/i.test(src);
}

function ChapterMedia({
  src,
  focus,
  playbackRate,
  darken,
}: {
  src: string;
  focus: string;
  playbackRate: number;
  darken?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.playbackRate = playbackRate;
  }, [playbackRate, src]);

  return (
    <>
      {isVideoSrc(src) ? (
        <video
          ref={videoRef}
          src={src}
          className={`absolute inset-0 h-full w-full object-cover ${focus}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${focus}`}
          loading="lazy"
        />
      )}
      {darken ? <div className="absolute inset-0 bg-[#022534]/35" aria-hidden /> : null}
    </>
  );
}

export function ComfortExperiences() {
  return (
    <section aria-label="Comfort experiences">
      {chapters.map((chapter) => (
        <div key={chapter.id} className={`${chapter.bg} ${chapter.text}`}>
          <div className="blu-container-wide grid items-center gap-10 py-16 md:grid-cols-2 md:gap-14 md:py-24">
            <div className={chapter.id === "mould" ? "md:order-2" : undefined}>
              <TextReveal>
                <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
                  {chapter.eyebrow}
                </p>
              </TextReveal>
              <TextReveal delay={0.06}>
                <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
                  {chapter.headline}
                </h2>
              </TextReveal>
              <TextReveal delay={0.1}>
                <p className={`mt-5 max-w-[40ch] text-base leading-relaxed md:text-lg ${chapter.muted}`}>
                  {chapter.copy}
                </p>
              </TextReveal>
            </div>
            <div
              className={`relative aspect-[4/5] overflow-hidden rounded-2xl md:aspect-[5/6] ${
                chapter.id === "mould" ? "md:order-1" : ""
              }`}
            >
              <ChapterMedia
                src={chapter.mediaSrc}
                focus={chapter.focus}
                playbackRate={chapter.playbackRate}
                darken={chapter.id === "comfort"}
              />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
