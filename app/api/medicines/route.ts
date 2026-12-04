import { NextResponse } from "next/server";
import { getMedicinesFresh } from "../../../lib/medicines";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hospitalId = searchParams.get("hospitalId");
  const category = searchParams.get("category");
  const query = searchParams.get("q");
  const availableOnly = searchParams.get("availableOnly") === "true";

  try {
    const results = await getMedicinesFresh({
      hospitalId,
      category,
      query,
      availableOnly,
    });

    return NextResponse.json({ medicines: results });
  } catch (error) {
    console.error("Failed to load medicines", error);
    return NextResponse.json(
      { error: "Unable to load medicines." },
      { status: 500 },
    );
  }
}