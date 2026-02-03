import { NextResponse } from "next/server";
import { getHistData, getStats } from "~/server/db/calls";

export const runtime = "nodejs";

type OncReadReq = {
  fields: string[];
  from: string;
  to: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<OncReadReq>;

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

    // Validate from/to
    if (typeof body.from !== "string" || typeof body.to !== "string") {
      return NextResponse.json(
        { error: "Missing `from` or `to`" },
        { status: 400 }
      );
    }

    const fromDate = new Date(body.from);
    const toDate = new Date(body.to);

    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid `from` or `to` date" },
        { status: 400 }
      );
    }

    const [data, statsArr] = await Promise.all([
      getHistData(fields, fromDate, toDate),
      getStats(fields, fromDate, toDate)
    ]);

    // Normalize stats to an object (your client expects stats["minTemp"] not stats[0]["minTemp"])
    const stats = Array.isArray(statsArr) ? (statsArr[0] ?? {}) : statsArr;

    return NextResponse.json({ data, stats });
  } catch (err) {
    console.error("onc-data error:", err);
    return NextResponse.json(
      { error: "Failed to read ONC data" },
      { status: 500 }
    );
  }
}
