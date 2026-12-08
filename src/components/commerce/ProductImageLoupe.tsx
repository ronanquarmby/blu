"use client";

import { useEffect, useRef } from "react";
import { resolveMediaSrc } from "@/lib/media/resolve";

const LENS = 168;
const ZOOM = 2.5;

export function ProductImageLoupe({ src, alt }: { src?: string | null; alt: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const enabledRef = useRef(false);
  const resolved = resolveMediaSrc(src);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      enabledRef.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const lens = lensRef.current;
    if (lens) lens.style.opacity = "0";
  }, [resolved]);

  function hide() {
    const lens = lensRef.current;
    if (lens) lens.style.opacity = "0";
    if (frameRef.current) frameRef.current.style.cursor = "";
  }

  function move(event: React.MouseEvent<HTMLDivElement>) {
    const lens = lensRef.current;
    const img = imgRef.current;
    if (!lens || !img || !enabledRef.current || !img.naturalWidth || !resolved) {
      hide();
      return;
    }

    const rect = img.getBoundingClientRect();
    const style = getComputedStyle(img);
    const padLeft = Number.parseFloat(style.paddingLeft) || 0;
    const padRight = Number.parseFloat(style.paddingRight) || 0;
    const padTop = Number.parseFloat(style.paddingTop) || 0;
    const padBottom = Number.parseFloat(style.paddingBottom) || 0;
    const contentWidth = rect.width - padLeft - padRight;
    const contentHeight = rect.height - padTop - padBottom;
    const scale = Math.min(contentWidth / img.naturalWidth, contentHeight / img.naturalHeight);
    const renderedWidth = img.naturalWidth * scale;
    const renderedHeight = img.naturalHeight * scale;
    const originX = padLeft + (contentWidth - renderedWidth) / 2;
    const originY = padTop + (contentHeight - renderedHeight) / 2;
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;

    if (
      pointerX < originX ||
      pointerY < originY ||
      pointerX > originX + renderedWidth ||
      pointerY > originY + renderedHeight
    ) {
      hide();
      return;
    }

    const lensSize = Math.min(LENS, renderedWidth, renderedHeight);
    const fractionX = (pointerX - originX) / renderedWidth;
    const fractionY = (pointerY - originY) / renderedHeight;
    const backgroundWidth = renderedWidth * ZOOM;
    const backgroundHeight = renderedHeight * ZOOM;
    const lensX = Math.min(
      Math.max(pointerX - lensSize / 2, 0),
      Math.max(rect.width - lensSize, 0),
    );
    const lensY = Math.min(
      Math.max(pointerY - lensSize / 2, 0),
      Math.max(rect.height - lensSize, 0),
    );
    const backgroundX = pointerX - lensX - fractionX * backgroundWidth;
    const backgroundY = pointerY - lensY - fractionY * backgroundHeight;

    lens.style.opacity = "1";
    if (frameRef.current) frameRef.current.style.cursor = "none";
    lens.style.width = `${lensSize}px`;
    lens.style.height = `${lensSize}px`;
    lens.style.left = `${lensX}px`;
    lens.style.top = `${lensY}px`;
    lens.style.backgroundSize = `${backgroundWidth}px ${backgroundHeight}px`;
    lens.style.backgroundPosition = `${backgroundX}px ${backgroundY}px`;
  }

  if (!resolved) return null;

  return (
    <div
      ref={frameRef}
      className="absolute inset-0 cursor-zoom-in"
      data-blu-loupe=""
      onMouseMove={move}
      onMouseLeave={hide}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={resolved}
        alt={alt}
        className="h-full w-full object-contain p-4 md:p-6"
        draggable={false}
      />
      <div
        ref={lensRef}
        aria-hidden
        className="pointer-events-none absolute rounded-xl border-2 border-white opacity-0 shadow-[0_10px_28px_rgba(2,37,52,0.35)] ring-1 ring-[#022534]/15"
        style={{
          width: LENS,
          height: LENS,
          backgroundImage: `url("${resolved.replace(/"/g, "%22")}")`,
          backgroundRepeat: "no-repeat",
        }}
      />
    </div>
  );
}
