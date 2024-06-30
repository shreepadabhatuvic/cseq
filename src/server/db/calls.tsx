"use server";

import { db } from "~/server/db";
import { between, max, min, sql, avg, count } from "drizzle-orm";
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
      date: sql<Date>`TO_TIMESTAMP(PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY CAST(EXTRACT(epoch FROM ${fullData.date}) AS INTEGER)))::TIMESTAMP`.as(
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

export const getStats = async (
  selectedFields: string[],
  fromDate: Date,
  toDate: Date
) => {
  const data = await db
    .select({
      ...(selectedFields.includes("conductivity")
        ? {
            minConductivity: min(oncData.conductivity),
            maxConductivity: max(oncData.conductivity),
            avgConductivity: avg(oncData.conductivity),
            cntConductivity: count(oncData.conductivity),
            stdConductivity:
              sql<number>`STDDEV_SAMP(${oncData.conductivity})`.as(
                "stdConductivity"
              ),
            varConductivity: sql<number>`VAR_SAMP(${oncData.conductivity})`.as(
              "varConductivity"
            ),
            p25Conductivity:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.conductivity})`.as(
                "p25Conductivity"
              ),
            p50Conductivity:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.conductivity})`.as(
                "p50Conductivity"
              ),
            p75Conductivity:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.conductivity})`.as(
                "p75Conductivity"
              )
          }
        : {}),
      ...(selectedFields.includes("chlorophyll")
        ? {
            minChlorophyll: min(oncData.chlorophyll),
            maxChlorophyll: max(oncData.chlorophyll),
            avgChlorophyll: avg(oncData.chlorophyll),
            cntChlorophyll: count(oncData.chlorophyll),
            stdChlorophyll: sql<number>`STDDEV_SAMP(${oncData.chlorophyll})`.as(
              "stdChlorophyll"
            ),
            varChlorophyll: sql<number>`VAR_SAMP(${oncData.chlorophyll})`.as(
              "varChlorophyll"
            ),
            p25Chlorophyll:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.chlorophyll})`.as(
                "p25Chlorophyll"
              ),
            p50Chlorophyll:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.chlorophyll})`.as(
                "p50Chlorophyll"
              ),
            p75Chlorophyll:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.chlorophyll})`.as(
                "p75Chlorophyll"
              )
          }
        : {})
    })
    .from(oncData)
    .where(between(oncData.date, fromDate, toDate));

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
