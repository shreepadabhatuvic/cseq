"use server";

import { db } from "~/server/db";
import { between, max, min } from "drizzle-orm";
import { oncData } from "~/server/db/schema";
export const getHistData = async (
  selectedFields: string[],
  fromDate: Date,
  toDate: Date,
) => {
  const data = await db
    .select({
      date: oncData.date,
      ...(selectedFields.includes("conductivity")
        ? { conductivity: oncData.conductivity }
        : {}),
      ...(selectedFields.includes("density")
        ? { density: oncData.density }
        : {}),
      ...(selectedFields.includes("salinity")
        ? { salinity: oncData.salinity }
        : {}),
      ...(selectedFields.includes("pressure")
        ? { pressure: oncData.pressure }
        : {}),
      ...(selectedFields.includes("temperature")
        ? { temperature: oncData.temperature }
        : {}),
      ...(selectedFields.includes("turbidity")
        ? { turbidity: oncData.turbidity }
        : {}),
      ...(selectedFields.includes("chlorophyll")
        ? { chlorophyll: oncData.chlorophyll }
        : {}),
      ...(selectedFields.includes("oxygen") ? { oxygen: oncData.oxygen } : {}),
    })
    .from(oncData)
    .where(between(oncData.date, fromDate, toDate));
  //.limit(10);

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
  conductivity?: number | null;
  density?: number | null;
  salinity?: number | null;
  pressure?: number | null;
  temperature?: number | null;
  turbidity?: number | null;
  chlorophyll?: number | null;
  oxygen?: number | null;
};
