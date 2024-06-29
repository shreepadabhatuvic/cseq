"use server";

import { db } from "~/server/db";
import { between, max, min, sql, avg } from "drizzle-orm";
import { oncData } from "~/server/db/schema";
import { format, differenceInDays, differenceInMonths } from "date-fns";

export const getHistData = async (
  selectedFields: string[],
  fromDate: Date,
  toDate: Date,
) => {
  const daysDifference = differenceInDays(toDate, fromDate);
  const monthsDifference = differenceInMonths(toDate, fromDate);

  let aggregation: "hour" | "day" | "month" | "year" = "hour";
  let dateFormat: string;

  if (daysDifference <= 2) {
    aggregation = "hour";
    dateFormat = "dd HH:mm";
  } else if (daysDifference > 2 && daysDifference <= 30) {
    aggregation = "day";
    dateFormat = "MM-dd";
  } else if (monthsDifference > 1 && monthsDifference <= 30) {
    aggregation = "month";
    dateFormat = "yyyy-MM";
  } else {
    aggregation = "year";
    dateFormat = "yyyy";
  }

  const data = await db
    .select({
      date: sql`DATE_TRUNC(${aggregation}, ${oncData.date}::timestamp)`,
      ...(selectedFields.includes("conductivity")
        ? { conductivity: avg(oncData.conductivity) }
        : {}),
      ...(selectedFields.includes("density")
        ? { density: avg(oncData.density) }
        : {}),
      ...(selectedFields.includes("salinity")
        ? { salinity: avg(oncData.salinity) }
        : {}),
      ...(selectedFields.includes("pressure")
        ? { pressure: avg(oncData.pressure) }
        : {}),
      ...(selectedFields.includes("temperature")
        ? { temperature: avg(oncData.temperature) }
        : {}),
      ...(selectedFields.includes("turbidity")
        ? { turbidity: avg(oncData.turbidity) }
        : {}),
      ...(selectedFields.includes("chlorophyll")
        ? { chlorophyll: avg(oncData.chlorophyll) }
        : {}),
      ...(selectedFields.includes("oxygen")
        ? { oxygen: avg(oncData.oxygen) }
        : {}),
    })
    .from(oncData)
    .where(between(oncData.date, fromDate, toDate))
    .groupBy(oncData.date);

  return data;
};

export const getDateRange = async () => {
  const data = await db
    .select({ startDate: min(oncData.date), endDate: max(oncData.date) })
    .from(oncData);

  return data;
};

export type oncDataSelect = {
  date: string | Date | null;
  conductivity?: number | null;
  density?: number | null;
  salinity?: number | null;
  pressure?: number | null;
  temperature?: number | null;
  turbidity?: number | null;
  chlorophyll?: number | null;
  oxygen?: number | null;
};
