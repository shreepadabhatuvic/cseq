import { NextResponse } from "next/server";
import { getDroneData, getDroneStats } from "~/server/db/calls";

// Ensure this runs in Node.js (Neon/Drizzle needs Node, not Edge)
export const runtime = "nodejs";

type DroneReadReq = {
  fields: string[];
  from?: string;
  to?: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<DroneReadReq>;

    // Validate fields
    const fields = Array.isArray(body.fields)
      ? body.fields.filter(
          (f): f is string => typeof f === "string" && f.length > 0
        )
      : [];

    if (fields.length === 0) {
      return NextResponse.json(
        { error: "Missing or invalid `fields` (must be string[])" },
        { status: 400 }
      );
    }

    // Parse dates safely (optional)
    const fromDate =
      typeof body.from === "string" && !isNaN(new Date(body.from).getTime())
        ? new Date(body.from)
        : undefined;

    const toDate =
      typeof body.to === "string" && !isNaN(new Date(body.to).getTime())
        ? new Date(body.to)
        : undefined;

    // Fetch both in parallel
    const [data, statsArr] = await Promise.all([
      getDroneData(fields, fromDate, toDate),
      // If your getDroneStats ALSO supports dates, change to: getDroneStats(fields, fromDate, toDate)
      getDroneStats(fields, fromDate, toDate)
    ]);

    // Many of your stats functions return array with 1 row -> normalize to object
    const stats = Array.isArray(statsArr) ? (statsArr[0] ?? {}) : statsArr;

    return NextResponse.json({ data, stats });
  } catch (err) {
    console.error("drone-read error:", err);
    return NextResponse.json(
      { error: "Failed to read drone data" },
      { status: 500 }
    );
  }
}
