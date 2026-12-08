"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type MediaItem = {
  id: string;
  url: string;
  alt: string | null;
  position: number;
  variantId: string | null;
};

type VariantOption = { id: string; title: string };

export function ProductMediaManager({
  productId,
  initialMedia,
  variants = [],
}: {
  productId: string;
  initialMedia: MediaItem[];
  variants?: VariantOption[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState(initialMedia);
  const [alt, setAlt] = useState("");
  const [uploadVariantId, setUploadVariantId] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const dragIdRef = useRef<string | null>(null);

  useEffect(() => {
    setMedia(initialMedia);
  }, [initialMedia]);

  async function refresh() {
    const res = await fetch(`/api/admin/products/${productId}/media`);
    const data = await res.json();
    if (res.ok && Array.isArray(data.media)) setMedia(data.media);
    router.refresh();
  }

  async function persistOrder(next: MediaItem[]) {
    const previous = media;
    setMedia(next);
    setBusyId("reorder");
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reorder",
          orderedIds: next.map((item) => item.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMedia(previous);
        setError(data.error ?? "Could not save image order");
        return;
      }
      if (Array.isArray(data.media)) {
        setMedia(data.media);
      }
      router.refresh();
    } catch {
      setMedia(previous);
      setError("Could not save image order. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  function moveItem(fromId: string, toId: string) {
    if (fromId === toId) return;
    const fromIndex = media.findIndex((item) => item.id === fromId);
    const toIndex = media.findIndex((item) => item.id === toId);
    if (fromIndex < 0 || toIndex < 0) return;

    const next = [...media];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void persistOrder(next.map((item, index) => ({ ...item, position: index })));
  }

  async function assignVariant(mediaId: string, variantId: string) {
    setBusyId(mediaId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_variant",
          mediaId,
          variantId: variantId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not assign image");
        return;
      }
      if (Array.isArray(data.media)) setMedia(data.media);
      router.refresh();
    } catch {
      setError("Could not assign image. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function runMediaAction(action: "make_primary" | "delete", mediaId: string) {
    setBusyId(mediaId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, mediaId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? `Could not ${action === "delete" ? "remove" : "update"} image`);
        return;
      }
      if (Array.isArray(data.media)) {
        setMedia(data.media);
      } else {
        await refresh();
      }
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      setError("Choose one or more image files (JPG, PNG, WebP, GIF, AVIF)");
      return;
    }

    setLoading(true);
    setError(null);
    const body = new FormData();
    for (const file of files) body.append("files", file);
    if (alt.trim()) body.append("alt", alt.trim());
    if (uploadVariantId) body.append("variantId", uploadVariantId);

    try {
      const res = await fetch(`/api/admin/products/${productId}/media`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      setAlt("");
      if (inputRef.current) inputRef.current.value = "";
      await refresh();
    } catch {
      setError("Upload failed — check the file and try again");
    } finally {
      setLoading(false);
    }
  }

  const reordering = busyId === "reorder";

  return (
    <section className="rounded-xl border border-[#e1e3e5] bg-white p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold">Product images</h3>
        <p className="text-xs text-[#6d7175]">
          Upload as many images as you need. Assign each photo to a variant, such as Black or
          Stainless Steel. Photos left on “All variants” show when a variant has no photos of its own.
        </p>
      </div>

      {media.length === 0 ? (
        <p className="mb-4 text-sm text-[#6d7175]">No images yet.</p>
      ) : (
        <ul className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item, index) => {
            const isDragging = draggingId === item.id;
            const isDropTarget = dropTargetId === item.id && draggingId !== item.id;
            return (
              <li
                key={item.id}
                draggable={!loading && busyId === null}
                onDragStart={(e) => {
                  dragIdRef.current = item.id;
                  setDraggingId(item.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", item.id);
                }}
                onDragEnd={() => {
                  dragIdRef.current = null;
                  setDraggingId(null);
                  setDropTargetId(null);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragIdRef.current && dragIdRef.current !== item.id) {
                    setDropTargetId(item.id);
                  }
                }}
                onDragLeave={() => {
                  setDropTargetId((current) => (current === item.id ? null : current));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromId = dragIdRef.current ?? e.dataTransfer.getData("text/plain");
                  setDropTargetId(null);
                  setDraggingId(null);
                  dragIdRef.current = null;
                  if (fromId) moveItem(fromId, item.id);
                }}
                className={`overflow-hidden rounded-lg border bg-white transition ${
                  isDragging
                    ? "border-[#08546C] opacity-50"
                    : isDropTarget
                      ? "border-[#08546C] ring-2 ring-[#08546C]/25"
                      : "border-[#e1e3e5]"
                } ${reordering ? "pointer-events-none opacity-70" : "cursor-grab active:cursor-grabbing"}`}
              >
                <div className="relative aspect-[4/5] bg-[#f6f6f7]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.alt ?? ""}
                    className="pointer-events-none h-full w-full object-contain p-3"
                    draggable={false}
                  />
                  <span className="absolute left-2 top-2 rounded bg-[#202223]/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    {index === 0 ? "Primary" : `#${index + 1}`}
                  </span>
                  <span
                    className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded bg-white/90 text-[#6d7175] shadow-sm"
                    aria-hidden
                    title="Drag to reorder"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                      <circle cx="5" cy="4" r="1.25" />
                      <circle cx="11" cy="4" r="1.25" />
                      <circle cx="5" cy="8" r="1.25" />
                      <circle cx="11" cy="8" r="1.25" />
                      <circle cx="5" cy="12" r="1.25" />
                      <circle cx="11" cy="12" r="1.25" />
                    </svg>
                  </span>
                </div>
                <div className="space-y-2 p-2">
                  <p className="truncate text-xs text-[#6d7175]">{item.url}</p>
                  {variants.length > 0 && (
                    <label className="block text-xs text-[#6d7175]">
                      Shows for
                      <select
                        className="mt-1 w-full cursor-pointer rounded border border-[#c9cccf] bg-white px-2 py-1 text-xs text-[#202223]"
                        value={item.variantId ?? ""}
                        disabled={busyId === item.id}
                        onChange={(e) => void assignVariant(item.id, e.target.value)}
                      >
                        <option value="">All variants</option>
                        {variants.map((variant) => (
                          <option key={variant.id} value={variant.id}>
                            {variant.title}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {index !== 0 && (
                      <button
                        type="button"
                        disabled={busyId === item.id || loading || reordering}
                        className="rounded px-1.5 py-1 text-xs font-medium text-[#08546C] hover:bg-[#edf3f7] disabled:opacity-50"
                        onClick={() => void runMediaAction("make_primary", item.id)}
                      >
                        {busyId === item.id ? "Saving…" : "Make primary"}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === item.id || loading || reordering}
                      className="rounded px-1.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                      onClick={() => void runMediaAction("delete", item.id)}
                    >
                      {busyId === item.id ? "Removing…" : "Remove"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid gap-3 border-t border-[#e1e3e5] pt-4 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-medium">Upload images</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            multiple
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) void uploadFiles(e.target.files);
            }}
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files?.length) void uploadFiles(e.dataTransfer.files);
            }}
            className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition ${
              dragOver
                ? "border-[#08546C] bg-[#edf3f7]"
                : "border-[#c9cccf] bg-[#fafafa] hover:border-[#08546C]/60 hover:bg-[#f6f6f7]"
            } disabled:opacity-60`}
          >
            <span className="text-sm font-medium text-[#202223]">
              {loading ? "Uploading…" : "Click to choose images"}
            </span>
            <span className="mt-1 text-xs text-[#6d7175]">
              Or drag and drop. Select multiple files at once.
            </span>
          </button>
          {variants.length > 0 && (
            <label className="block text-xs text-[#6d7175]">
              Add new images to
              <select
                className="mt-1 w-full cursor-pointer rounded border border-[#c9cccf] bg-white px-2 py-1.5 text-sm text-[#202223]"
                value={uploadVariantId}
                onChange={(event) => setUploadVariantId(event.target.value)}
              >
                <option value="">All variants</option>
                {variants.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {variant.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <input
            className="w-full rounded-lg border border-[#c9cccf] px-3 py-2 text-sm"
            placeholder="Optional alt text for new uploads"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
          />
        </div>

        <form
          className="space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!url.trim()) {
              setError("Enter a public image path to attach");
              return;
            }
            setLoading(true);
            setError(null);
            const body = new FormData();
            body.append("url", url.trim());
            if (alt.trim()) body.append("alt", alt.trim());
    if (uploadVariantId) body.append("variantId", uploadVariantId);
            const res = await fetch(`/api/admin/products/${productId}/media`, {
              method: "POST",
              body,
            });
            const data = await res.json();
            setLoading(false);
            if (!res.ok) {
              setError(data.error ?? "Could not attach URL");
              return;
            }
            setUrl("");
            await refresh();
          }}
        >
          <p className="text-sm font-medium">Attach existing path</p>
          <input
            className="w-full rounded-lg border border-[#c9cccf] px-3 py-2 text-sm"
            placeholder="/assets/products/…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <p className="text-xs text-[#6d7175]">
            Optional: link a file already in the repo, e.g.{" "}
            <code>/assets/products/dehumidifiers/dehumidifier-50l.png</code>
          </p>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            Attach path
          </button>
        </form>
      </div>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {reordering && <p className="mt-3 text-sm text-[#6d7175]">Saving new order…</p>}
    </section>
  );
}
