import { unlink } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; mediaId: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, mediaId } = await params;
  const body = await request.json();

  if (body.action === "make_primary") {
    const all = await prisma.productMedia.findMany({
      where: { productId: id },
      orderBy: { position: "asc" },
    });
    const target = all.find((m) => m.id === mediaId);
    if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const reordered = [target, ...all.filter((m) => m.id !== mediaId)];
    await prisma.$transaction(
      reordered.map((m, index) =>
        prisma.productMedia.update({ where: { id: m.id }, data: { position: index } }),
      ),
    );
    return NextResponse.json({ ok: true });
  }

  if (typeof body.alt === "string") {
    const media = await prisma.productMedia.update({
      where: { id: mediaId },
      data: { alt: body.alt },
    });
    return NextResponse.json({ media });
  }

  if (Array.isArray(body.orderedIds)) {
    await prisma.$transaction(
      (body.orderedIds as string[]).map((mediaRowId, index) =>
        prisma.productMedia.update({
          where: { id: mediaRowId },
          data: { position: index },
        }),
      ),
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string; mediaId: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, mediaId } = await params;

  const media = await prisma.productMedia.findFirst({
    where: { id: mediaId, productId: id },
  });
  if (!media) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.productMedia.delete({ where: { id: mediaId } });

  if (media.url.startsWith("/uploads/products/")) {
    try {
      await unlink(path.join(process.cwd(), "public", media.url.replace(/^\//, "")));
    } catch {
      /* file may already be gone */
    }
  }

  return NextResponse.json({ ok: true });
}
