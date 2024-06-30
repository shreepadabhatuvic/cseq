"use server";

import { db } from "~/server/db";
import { between, max, min, sql, avg, lte, and, lt } from "drizzle-orm";
import { oncData } from "~/server/db/schema";

export const getHistData = async (
  selectedFields: string[],
  fromDate: Date,
  toDate: Date
) => {
  const fullData = db.$with("fullData").as(
    db
      .select({
        id: oncData.id,
        date: oncData.date,
        bucket: sql<number>`NTILE(20) OVER (ORDER BY ${oncData.id})`.as(
          "bucket"
        ),
        conductivity: oncData.conductivity,
        density: oncData.density,
        salinity: oncData.salinity,
        pressure: oncData.pressure,
        temperature: oncData.temperature,
        turbidity: oncData.turbidity,
        chlorophyll: oncData.chlorophyll,
        oxygen: oncData.oxygen
      })
      .from(oncData)
      .where(between(oncData.date, fromDate, toDate))
  );

  const data = await db
    .with(fullData)
    .select({
      bucket: fullData.bucket,
      date: sql<Date>`TO_TIMESTAMP(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY CAST(EXTRACT(epoch FROM ${fullData.date}) AS INTEGER)))::TIMESTAMP`.as(
        "date"
      ),
      ...(selectedFields.includes("conductivity")
        ? { conductivity: avg(fullData.conductivity) }
        : {}),
      ...(selectedFields.includes("density")
        ? { density: avg(fullData.density) }
        : {}),
      ...(selectedFields.includes("salinity")
        ? { salinity: avg(fullData.salinity) }
        : {}),
      ...(selectedFields.includes("pressure")
        ? { pressure: avg(fullData.pressure) }
        : {}),
      ...(selectedFields.includes("temperature")
        ? { temperature: avg(fullData.temperature) }
        : {}),
      ...(selectedFields.includes("turbidity")
        ? { turbidity: avg(fullData.turbidity) }
        : {}),
      ...(selectedFields.includes("chlorophyll")
        ? { chlorophyll: avg(fullData.chlorophyll) }
        : {}),
      ...(selectedFields.includes("oxygen")
        ? { oxygen: avg(fullData.oxygen) }
        : {})
    })
    .from(fullData)
    .groupBy(fullData.bucket)
    .orderBy(fullData.bucket);

  return data;
};

export const getDateRange = async () => {
  const data = await db
    .select({ startDate: min(oncData.date), endDate: max(oncData.date) })
    .from(oncData);

  return data;
};

export type oncDataSelect = {
  date: Date | null;
  bucket?: number | null;
  conductivity?: number | null;
  density?: number | null;
  salinity?: number | null;
  pressure?: number | null;
  temperature?: number | null;
  turbidity?: number | null;
  chlorophyll?: number | null;
  oxygen?: number | null;
};
