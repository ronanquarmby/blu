import { NextResponse } from "next/server";
import { ProductStatus } from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { parseZarToMinor } from "@/lib/admin/money";
import { invalidateCatalogue } from "@/lib/catalogue";
import {
  deleteProduct,
  getProductById,
  setProductStatus,
  updateProduct,
  upsertVariant,
} from "@/lib/products/service";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    const body = await request.json();

    if (body.action === "archive") {
      const product = await setProductStatus(id, ProductStatus.ARCHIVED);
      invalidateCatalogue();
      return NextResponse.json({ product });
    }
    if (body.action === "restore") {
      const product = await setProductStatus(id, ProductStatus.ACTIVE);
      invalidateCatalogue();
      return NextResponse.json({ product });
    }
    if (body.action === "draft") {
      const product = await setProductStatus(id, ProductStatus.DRAFT);
      invalidateCatalogue();
      return NextResponse.json({ product });
    }
    if (body.action === "set_status" && body.status) {
      const status = body.status as ProductStatus;
      if (!Object.values(ProductStatus).includes(status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      const product = await setProductStatus(id, status);
      invalidateCatalogue();
      return NextResponse.json({ product });
    }

    const product = await updateProduct(id, {
      title: String(body.title ?? "").trim(),
      handle: body.handle,
      status: body.status as ProductStatus,
      description: body.description ?? "",
      shortDescription: body.shortDescription,
      category: body.category,
      family: body.family,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
    });

    if (body.variant?.sku) {
      await upsertVariant(id, {
        id: body.variant.id,
        title: body.variant.title ?? "Default",
        sku: String(body.variant.sku).trim(),
        priceMinor: parseZarToMinor(String(body.variant.price ?? "0")),
        availableForSale: Boolean(body.variant.availableForSale),
        inventoryAvailable: Number(body.variant.inventoryAvailable) || 0,
      });
    }

    const fresh = await getProductById(id);
    invalidateCatalogue();
    return NextResponse.json({ product: fresh ?? product });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to update product" },
      { status: 400 },
    );
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    await deleteProduct(id);
    invalidateCatalogue();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to delete product" },
      { status: 400 },
    );
  }
}
