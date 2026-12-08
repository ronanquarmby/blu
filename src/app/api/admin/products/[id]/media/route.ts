import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

const ALLOWED = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const media = await prisma.productMedia.findMany({
    where: { productId: id },
    orderBy: { position: "asc" },
  });
  return NextResponse.json({ media });
}

async function nextPosition(productId: string) {
  const max = await prisma.productMedia.aggregate({
    where: { productId },
    _max: { position: true },
  });
  return (max._max.position ?? -1) + 1;
}

async function saveUploadedFile(
  productId: string,
  file: File,
  alt: string,
  position: number,
  variantId?: string | null,
) {
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name || "").toLowerCase() || ".jpg";
  if (!ALLOWED.has(ext)) {
    throw new Error(`Unsupported image type: ${ext || "unknown"}`);
  }

  const dir = path.join(process.cwd(), "public", "uploads", "products", productId);
  await mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await writeFile(path.join(dir, filename), bytes);
  const url = `/uploads/products/${productId}/${filename}`;

  return prisma.productMedia.create({
    data: {
      productId,
      url,
      alt,
      position,
      variantId: variantId || null,
    },
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const contentType = request.headers.get("content-type") ?? "";

  // JSON actions: make_primary / delete (more reliable than nested dynamic DELETE/PATCH)
  if (contentType.includes("application/json")) {
    const body = await request.json();
    const mediaId = String(body.mediaId ?? "");

    if (body.action === "make_primary") {
      if (!mediaId) return NextResponse.json({ error: "mediaId required" }, { status: 400 });
      const all = await prisma.productMedia.findMany({
        where: { productId: id },
        orderBy: { position: "asc" },
      });
      const target = all.find((m) => m.id === mediaId);
      if (!target) return NextResponse.json({ error: "Image not found" }, { status: 404 });

      const group = all.filter((item) => item.variantId === target.variantId);
      const positions = group.map((item) => item.position).sort((a, b) => a - b);
      const reordered = [target, ...group.filter((item) => item.id !== mediaId)];
      await prisma.$transaction(async (tx) => {
        for (let i = 0; i < reordered.length; i++) {
          await tx.productMedia.update({
            where: { id: reordered[i].id },
            data: { position: positions[i] + 1000 },
          });
        }
        for (let i = 0; i < reordered.length; i++) {
          await tx.productMedia.update({
            where: { id: reordered[i].id },
            data: { position: positions[i] },
          });
        }
      });

      const media = await prisma.productMedia.findMany({
        where: { productId: id },
        orderBy: { position: "asc" },
      });
      return NextResponse.json({ ok: true, media });
    }

    if (body.action === "delete") {
      if (!mediaId) return NextResponse.json({ error: "mediaId required" }, { status: 400 });
      const media = await prisma.productMedia.findFirst({
        where: { id: mediaId, productId: id },
      });
      if (!media) return NextResponse.json({ error: "Image not found" }, { status: 404 });

      await prisma.productMedia.delete({ where: { id: mediaId } });

      if (media.url.startsWith("/uploads/products/")) {
        try {
          await unlink(path.join(process.cwd(), "public", media.url.replace(/^\//, "")));
        } catch {
          /* file may already be gone */
        }
      }

      const remaining = await prisma.productMedia.findMany({
        where: { productId: id },
        orderBy: { position: "asc" },
      });
      // Normalize positions after delete
      await prisma.$transaction(
        remaining.map((m, index) =>
          prisma.productMedia.update({ where: { id: m.id }, data: { position: index } }),
        ),
      );

      const mediaList = await prisma.productMedia.findMany({
        where: { productId: id },
        orderBy: { position: "asc" },
      });
      return NextResponse.json({ ok: true, media: mediaList });
    }

    if (body.action === "assign_variant") {
      if (!mediaId) return NextResponse.json({ error: "mediaId required" }, { status: 400 });
      const variantId = body.variantId ? String(body.variantId) : null;
      if (variantId) {
        const variant = await prisma.productVariant.findFirst({
          where: { id: variantId, productId: id },
        });
        if (!variant) return NextResponse.json({ error: "Variant not found" }, { status: 404 });
      }
      await prisma.productMedia.updateMany({
        where: { id: mediaId, productId: id },
        data: { variantId },
      });
      const media = await prisma.productMedia.findMany({
        where: { productId: id },
        orderBy: { position: "asc" },
      });
      return NextResponse.json({ ok: true, media });
    }

    if (body.action === "reorder") {
      const orderedIds = Array.isArray(body.orderedIds)
        ? (body.orderedIds as unknown[]).map(String).filter(Boolean)
        : [];
      if (orderedIds.length === 0) {
        return NextResponse.json({ error: "orderedIds required" }, { status: 400 });
      }

      const existing = await prisma.productMedia.findMany({
        where: { productId: id },
        select: { id: true },
      });
      const existingIds = new Set(existing.map((m) => m.id));
      if (
        orderedIds.length !== existing.length ||
        orderedIds.some((rowId) => !existingIds.has(rowId))
      ) {
        return NextResponse.json({ error: "orderedIds must match product media" }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        for (let i = 0; i < orderedIds.length; i++) {
          await tx.productMedia.update({
            where: { id: orderedIds[i] },
            data: { position: i + 1000 },
          });
        }
        for (let i = 0; i < orderedIds.length; i++) {
          await tx.productMedia.update({
            where: { id: orderedIds[i] },
            data: { position: i },
          });
        }
      });

      const media = await prisma.productMedia.findMany({
        where: { productId: id },
        orderBy: { position: "asc" },
      });
      return NextResponse.json({ ok: true, media });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  const form = await request.formData();
  const alt = String(form.get("alt") ?? product.title);
  const urlField = form.get("url");
  const requestedVariant = String(form.get("variantId") ?? "");
  const variantId = requestedVariant
    ? (
        await prisma.productVariant.findFirst({
          where: { id: requestedVariant, productId: id },
          select: { id: true },
        })
      )?.id ?? null
    : null;

  if (typeof urlField === "string" && urlField.trim()) {
    const created = await prisma.productMedia.create({
      data: {
        productId: id,
        url: urlField.trim(),
        alt,
        position: await nextPosition(id),
        variantId,
      },
    });
    return NextResponse.json({ media: created, mediaList: [created] }, { status: 201 });
  }

  const files = [...form.getAll("files"), ...form.getAll("file")].filter(
    (entry): entry is File => entry instanceof File && entry.size > 0,
  );

  if (files.length === 0) {
    return NextResponse.json({ error: "Choose one or more image files to upload" }, { status: 400 });
  }

  try {
    let position = await nextPosition(id);
    const mediaList = [];
    for (const file of files) {
      mediaList.push(await saveUploadedFile(id, file, alt || product.title, position, variantId));
      position += 1;
    }
    return NextResponse.json({ media: mediaList[0], mediaList }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 400 },
    );
  }
}
