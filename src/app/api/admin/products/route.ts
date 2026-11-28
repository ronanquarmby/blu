import { NextResponse } from "next/server";
import { ProductStatus } from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { parseZarToMinor } from "@/lib/admin/money";
import { invalidateCatalogue } from "@/lib/catalogue";
import { createProduct, listProducts } from "@/lib/products/service";

export async function GET(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const products = await listProducts({ q: searchParams.get("q") ?? undefined });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const product = await createProduct({
      title: String(body.title ?? "").trim(),
      handle: body.handle,
      status: (body.status as ProductStatus) ?? ProductStatus.DRAFT,
      description: body.description ?? "",
      shortDescription: body.shortDescription,
      category: body.category,
      family: body.family,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
      variant: body.variant
        ? {
            title: body.variant.title,
            sku: String(body.variant.sku ?? "").trim(),
            priceMinor: parseZarToMinor(String(body.variant.price ?? "0")),
            availableForSale: Boolean(body.variant.availableForSale),
            inventoryAvailable: Number(body.variant.inventoryAvailable) || 0,
          }
        : undefined,
    });
    invalidateCatalogue();
    return NextResponse.json({ product }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create product" },
      { status: 400 },
    );
  }
}
