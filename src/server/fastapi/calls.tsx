"use server";

import { db } from "../db";
import { oncData, oncDataPreds } from "../db/schema";
import { between, eq, sql, avg, or, lte } from "drizzle-orm";
import { env } from "~/env";

export type predDataType = {
  date: Date;
  conductivity: number | null;
  density: number | null;
  salinity: number | null;
  pressure: number | null;
  temperature: number | null;
  turbidity: number | null;
  chlorophyll: number | null;
  oxygen: number | null;
};

export const getPredictionData = async (
  selectedFields: string[],
  fromDate: Date,
  toDate: Date
) => {
  const daysToPredict = 30;
  const startDate = new Date(toDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const endDate = new Date(toDate.getTime() + 31 * 24 * 60 * 60 * 1000);
  fromDate = new Date(toDate.getTime() - 100 * 24 * 60 * 60 * 1000);
  const semiquery = db
    .select({
      date: oncData.date,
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
    .where(between(oncData.date, startDate, toDate))
    .orderBy(oncData.date);
  const currData = await semiquery;

  const predData = await fetch(env.FASTAPI_URL + "/predict/" + daysToPredict, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ currData: currData, selectedFields: selectedFields })
  });

  const predJson = (await predData.json()) as predDataType[];
  await Promise.all(
    predJson.map(async (pred) => {
      try {
        return await db
          .insert(oncDataPreds)
          .values({
            date: new Date(pred.date),
            conductivity: pred.conductivity,
            density: pred.density,
            salinity: pred.salinity,
            pressure: pred.pressure,
            temperature: pred.temperature,
            turbidity: pred.turbidity,
            chlorophyll: pred.chlorophyll,
            oxygen: pred.oxygen
          })
          .onConflictDoNothing();
      } catch (e) {
        console.error("Error: ", e);
      }
    })
  );

  const fullData = db.$with("fullData").as(
    db
      .select({
        date: sql<Date>`COALESCE(${oncDataPreds.date}, ${oncData.date})`.as(
          "date"
        ),
        bucket: sql<number>`NTILE(20) OVER (ORDER BY ${oncData.id})`.as(
          "bucket"
        ),
        onc_conductivity: oncData.conductivity,
        onc_density: oncData.density,
        onc_salinity: oncData.salinity,
        onc_pressure: oncData.pressure,
        onc_temperature: oncData.temperature,
        onc_turbidity: oncData.turbidity,
        onc_chlorophyll: oncData.chlorophyll,
        onc_oxygen: oncData.oxygen,
        pred_conductivity: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.conductivity} END`.as(
          "pred_conductivity"
        ),
        pred_density: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.density} END`.as(
          "pred_density"
        ),
        pred_salinity: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.salinity} END`.as(
          "pred_salinity"
        ),
        pred_pressure: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.pressure} END`.as(
          "pred_pressure"
        ),
        pred_temperature: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.temperature} END`.as(
          "pred_temperature"
        ),
        pred_turbidity: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.turbidity} END`.as(
          "pred_turbidity"
        ),
        pred_chlorophyll: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.chlorophyll} END`.as(
          "pred_chlorophyll"
        ),
        pred_oxygen: sql<
          number | null
        >`CASE WHEN ${lte(oncDataPreds.date, toDate)} THEN NULL ELSE ${oncDataPreds.oxygen} END`.as(
          "pred_oxygen"
        )
      })
      .from(oncData)
      .fullJoin(oncDataPreds, eq(oncDataPreds.date, oncData.date))
      .where(
        or(
          between(oncDataPreds.date, toDate, endDate),
          between(oncData.date, fromDate, toDate)
        )
      )
  );

  const query = db
    .with(fullData)
    .select({
      date: sql<Date>`TO_TIMESTAMP(PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY CAST(EXTRACT(epoch FROM ${fullData.date}) AS INTEGER)))::TIMESTAMP`.as(
        "date"
      ),
      ...(selectedFields.includes("conductivity")
        ? {
            conductivity: avg(fullData.onc_conductivity),
            pred_conductivity: avg(fullData.pred_conductivity)
          }
        : {}),
      ...(selectedFields.includes("density")
        ? {
            density: avg(fullData.onc_density),
            pred_density: avg(fullData.pred_density)
          }
        : {}),
      ...(selectedFields.includes("salinity")
        ? {
            salinity: avg(fullData.onc_salinity),
            pred_salinity: avg(fullData.pred_salinity)
          }
        : {}),
      ...(selectedFields.includes("pressure")
        ? {
            pressure: avg(fullData.onc_pressure),
            pred_pressure: avg(fullData.pred_pressure)
          }
        : {}),
      ...(selectedFields.includes("temperature")
        ? {
            temperature: avg(fullData.onc_temperature),
            pred_temperature: avg(fullData.pred_temperature)
          }
        : {}),
      ...(selectedFields.includes("turbidity")
        ? {
            turbidity: avg(fullData.onc_turbidity),
            pred_turbidity: avg(fullData.pred_turbidity)
          }
        : {}),
      ...(selectedFields.includes("chlorophyll")
        ? {
            chlorophyll: avg(fullData.onc_chlorophyll),
            pred_chlorophyll: avg(fullData.pred_chlorophyll)
          }
        : {}),
      ...(selectedFields.includes("oxygen")
        ? {
            oxygen: avg(fullData.onc_oxygen),
            pred_oxygen: avg(fullData.pred_oxygen)
          }
        : {})
    })
    .from(fullData)
    .groupBy(fullData.bucket)
    .orderBy(fullData.bucket);
  const data = await query;
  return { data: data, fromDate: fromDate, toDate: endDate };
};
