import { NextResponse } from "next/server";
import { getShippingQuotes } from "@/lib/shipping";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const country = (searchParams.get("country") || "ZA").toUpperCase();
  const subtotalMinor = Number(searchParams.get("subtotalMinor") ?? 0);

  try {
    const quotes = await getShippingQuotes({
      address: { country },
      subtotalMinor: Number.isFinite(subtotalMinor) ? subtotalMinor : 0,
    });
    return NextResponse.json({ quotes });
  } catch (error) {
    return NextResponse.json(
      {
        quotes: [],
        error: error instanceof Error ? error.message : "Could not load shipping options.",
      },
      { status: 500 },
    );
  }
}
