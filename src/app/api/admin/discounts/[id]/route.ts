import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { deleteDiscount, setDiscountActive } from "@/lib/discounts/service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await request.json();
    if (typeof body.active !== "boolean") {
      return NextResponse.json({ error: "Provide active: true|false" }, { status: 400 });
    }
    const discount = await setDiscountActive(id, body.active);
    return NextResponse.json({ discount });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to update discount" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    await deleteDiscount(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to delete discount" },
      { status: 400 },
    );
  }
}
