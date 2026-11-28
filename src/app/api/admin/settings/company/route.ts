import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

export async function PUT(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const banking = body.banking ?? {};
  const value = {
    legalName: String(body.legalName ?? "Blu"),
    tradingName: String(body.tradingName ?? "Blu"),
    vatNumber: body.vatNumber ? String(body.vatNumber) : null,
    address: body.address ? String(body.address) : null,
    email: body.email ? String(body.email) : null,
    phone: body.phone ? String(body.phone) : null,
    invoicePrefix: String(body.invoicePrefix ?? "INV"),
    nextInvoiceSequence: Number(body.nextInvoiceSequence) || 1,
    banking: {
      bankName: banking.bankName ? String(banking.bankName) : null,
      accountName: banking.accountName ? String(banking.accountName) : null,
      accountNumber: banking.accountNumber ? String(banking.accountNumber) : null,
      branchCode: banking.branchCode ? String(banking.branchCode) : null,
      accountType: banking.accountType ? String(banking.accountType) : null,
      swiftCode: banking.swiftCode ? String(banking.swiftCode) : null,
    },
  };

  const setting = await prisma.storeSetting.upsert({
    where: { key: "company" },
    update: { value },
    create: { key: "company", value },
  });

  return NextResponse.json({ setting });
}
