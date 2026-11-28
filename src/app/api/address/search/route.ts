import { NextResponse } from "next/server";
import { searchZaAddresses } from "@/lib/address/za";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = String(searchParams.get("q") ?? "").trim();

  if (q.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchZaAddresses(q);
    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json(
      {
        results: [],
        error: error instanceof Error ? error.message : "Address lookup unavailable.",
      },
      { status: 502 },
    );
  }
}
