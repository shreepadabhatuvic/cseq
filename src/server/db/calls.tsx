"use server";

import { db } from "~/server/db";
import { between, max, min, sql, avg, count, lte, and, gte } from "drizzle-orm";
import { oncData, droneData } from "~/server/db/schema";
import { type dronePostReqType } from "~/app/api/drone/route";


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
      //bucket: fullData.bucket,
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

export const getDroneData = async (
  selectedFields: string[],
  from?: Date | undefined,
  to?: Date | undefined
) => {
  const fullData = db.$with("fullData").as(
    db
      .select({
        id: droneData.id,
        date: droneData.date,
        bucket: sql<number>`NTILE(20) OVER (ORDER BY ${droneData.id})`.as(
          "bucket"
        ),
        conductivity: droneData.conductivity,
        density: droneData.density,
        salinity: droneData.salinity,
        pressure: droneData.pressure,
        temperature: droneData.temperature,
        turbidity: droneData.turbidity,
        chlorophyll: droneData.chlorophyll,
        oxygen: droneData.oxygen
      })
      .from(droneData)
      .where(
        and(from ? gte(droneData.date, from): undefined, to ? lte(droneData.date, to): undefined)
      )
  );

  const data = await db
    .with(fullData)
    .select({
      //bucket: fullData.bucket,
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
    .select({
      startDate: min(oncData.date),
      endDate: max(oncData.date),
      count: count(oncData.id)
    })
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
      ...(selectedFields.includes("density")
        ? {
            minDensity: min(oncData.density),
            maxDensity: max(oncData.density),
            avgDensity: avg(oncData.density),
            cntDensity: count(oncData.density),
            stdDensity: sql<number>`STDDEV_SAMP(${oncData.density})`.as(
              "stdDensity"
            ),
            varDensity: sql<number>`VAR_SAMP(${oncData.density})`.as(
              "varDensity"
            ),
            p25Density:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.density})`.as(
                "p25Density"
              ),
            p50Density:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.density})`.as(
                "p50Density"
              ),
            p75Density:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.density})`.as(
                "p75Density"
              )
          }
        : {}),
      ...(selectedFields.includes("salinity")
        ? {
            minSalinity: min(oncData.salinity),
            maxSalinity: max(oncData.salinity),
            avgSalinity: avg(oncData.salinity),
            cntSalinity: count(oncData.salinity),
            stdSalinity: sql<number>`STDDEV_SAMP(${oncData.salinity})`.as(
              "stdSalinity"
            ),
            varSalinity: sql<number>`VAR_SAMP(${oncData.salinity})`.as(
              "varSalinity"
            ),
            p25Salinity:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.salinity})`.as(
                "p25Salinity"
              ),
            p50Salinity:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.salinity})`.as(
                "p50Salinity"
              ),
            p75Salinity:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.salinity})`.as(
                "p75Salinity"
              )
          }
        : {}),
      ...(selectedFields.includes("pressure")
        ? {
            minPressure: min(oncData.pressure),
            maxPressure: max(oncData.pressure),
            avgPressure: avg(oncData.pressure),
            cntPressure: count(oncData.pressure),
            stdPressure: sql<number>`STDDEV_SAMP(${oncData.pressure})`.as(
              "stdPressure"
            ),
            varPressure: sql<number>`VAR_SAMP(${oncData.pressure})`.as(
              "varPressure"
            ),
            p25Pressure:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.pressure})`.as(
                "p25Pressure"
              ),
            p50Pressure:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.pressure})`.as(
                "p50Pressure"
              ),
            p75Pressure:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.pressure})`.as(
                "p75Pressure"
              )
          }
        : {}),
      ...(selectedFields.includes("temperature")
        ? {
            minTemperature: min(oncData.temperature),
            maxTemperature: max(oncData.temperature),
            avgTemperature: avg(oncData.temperature),
            cntTemperature: count(oncData.temperature),
            stdTemperature: sql<number>`STDDEV_SAMP(${oncData.temperature})`.as(
              "stdTemperature"
            ),
            varTemperature: sql<number>`VAR_SAMP(${oncData.temperature})`.as(
              "varTemperature"
            ),
            p25Temperature:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.temperature})`.as(
                "p25Temperature"
              ),
            p50Temperature:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.temperature})`.as(
                "p50Temperature"
              ),
            p75Temperature:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.temperature})`.as(
                "p75Temperature"
              )
          }
        : {}),
      ...(selectedFields.includes("turbidity")
        ? {
            minTurbidity: min(oncData.turbidity),
            maxTurbidity: max(oncData.turbidity),
            avgTurbidity: avg(oncData.turbidity),
            cntTurbidity: count(oncData.turbidity),
            stdTurbidity: sql<number>`STDDEV_SAMP(${oncData.turbidity})`.as(
              "stdTurbidity"
            ),
            varTurbidity: sql<number>`VAR_SAMP(${oncData.turbidity})`.as(
              "varTurbidity"
            ),
            p25Turbidity:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.turbidity})`.as(
                "p25Turbidity"
              ),
            p50Turbidity:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.turbidity})`.as(
                "p50Turbidity"
              ),
            p75Turbidity:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.turbidity})`.as(
                "p75Turbidity"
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
        : {}),
      ...(selectedFields.includes("oxygen")
        ? {
            minOxygen: min(oncData.oxygen),
            maxOxygen: max(oncData.oxygen),
            avgOxygen: avg(oncData.oxygen),
            cntOxygen: count(oncData.oxygen),
            stdOxygen: sql<number>`STDDEV_SAMP(${oncData.oxygen})`.as(
              "stdOxygen"
            ),
            varOxygen: sql<number>`VAR_SAMP(${oncData.oxygen})`.as("varOxygen"),
            p25Oxygen:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${oncData.oxygen})`.as(
                "p25Oxygen"
              ),
            p50Oxygen:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${oncData.oxygen})`.as(
                "p50Oxygen"
              ),
            p75Oxygen:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${oncData.oxygen})`.as(
                "p75Oxygen"
              )
          }
        : {})
    })
    .from(oncData)
    .where(between(oncData.date, fromDate, toDate))
    .limit(1);

  return data;
};

export const getDroneStats = async (
  selectedFields: string[],
  from: Date | undefined,
  to: Date | undefined
) => {
  const data = await db
    .select({
      ...(selectedFields.includes("conductivity")
        ? {
            minConductivity: min(droneData.conductivity),
            maxConductivity: max(droneData.conductivity),
            avgConductivity: avg(droneData.conductivity),
            cntConductivity: count(droneData.conductivity),
            stdConductivity:
              sql<number>`STDDEV_SAMP(${droneData.conductivity})`.as(
                "stdConductivity"
              ),
            varConductivity:
              sql<number>`VAR_SAMP(${droneData.conductivity})`.as(
                "varConductivity"
              ),
            p25Conductivity:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.conductivity})`.as(
                "p25Conductivity"
              ),
            p50Conductivity:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.conductivity})`.as(
                "p50Conductivity"
              ),
            p75Conductivity:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.conductivity})`.as(
                "p75Conductivity"
              )
          }
        : {}),
      ...(selectedFields.includes("density")
        ? {
            minDensity: min(droneData.density),
            maxDensity: max(droneData.density),
            avgDensity: avg(droneData.density),
            cntDensity: count(droneData.density),
            stdDensity: sql<number>`STDDEV_SAMP(${droneData.density})`.as(
              "stdDensity"
            ),
            varDensity: sql<number>`VAR_SAMP(${droneData.density})`.as(
              "varDensity"
            ),
            p25Density:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.density})`.as(
                "p25Density"
              ),
            p50Density:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.density})`.as(
                "p50Density"
              ),
            p75Density:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.density})`.as(
                "p75Density"
              )
          }
        : {}),
      ...(selectedFields.includes("salinity")
        ? {
            minSalinity: min(droneData.salinity),
            maxSalinity: max(droneData.salinity),
            avgSalinity: avg(droneData.salinity),
            cntSalinity: count(droneData.salinity),
            stdSalinity: sql<number>`STDDEV_SAMP(${droneData.salinity})`.as(
              "stdSalinity"
            ),
            varSalinity: sql<number>`VAR_SAMP(${droneData.salinity})`.as(
              "varSalinity"
            ),
            p25Salinity:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.salinity})`.as(
                "p25Salinity"
              ),
            p50Salinity:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.salinity})`.as(
                "p50Salinity"
              ),
            p75Salinity:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.salinity})`.as(
                "p75Salinity"
              )
          }
        : {}),
      ...(selectedFields.includes("pressure")
        ? {
            minPressure: min(droneData.pressure),
            maxPressure: max(droneData.pressure),
            avgPressure: avg(droneData.pressure),
            cntPressure: count(droneData.pressure),
            stdPressure: sql<number>`STDDEV_SAMP(${droneData.pressure})`.as(
              "stdPressure"
            ),
            varPressure: sql<number>`VAR_SAMP(${droneData.pressure})`.as(
              "varPressure"
            ),
            p25Pressure:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.pressure})`.as(
                "p25Pressure"
              ),
            p50Pressure:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.pressure})`.as(
                "p50Pressure"
              ),
            p75Pressure:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.pressure})`.as(
                "p75Pressure"
              )
          }
        : {}),
      ...(selectedFields.includes("temperature")
        ? {
            minTemperature: min(droneData.temperature),
            maxTemperature: max(droneData.temperature),
            avgTemperature: avg(droneData.temperature),
            cntTemperature: count(droneData.temperature),
            stdTemperature:
              sql<number>`STDDEV_SAMP(${droneData.temperature})`.as(
                "stdTemperature"
              ),
            varTemperature: sql<number>`VAR_SAMP(${droneData.temperature})`.as(
              "varTemperature"
            ),
            p25Temperature:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.temperature})`.as(
                "p25Temperature"
              ),
            p50Temperature:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.temperature})`.as(
                "p50Temperature"
              ),
            p75Temperature:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.temperature})`.as(
                "p75Temperature"
              )
          }
        : {}),
      ...(selectedFields.includes("turbidity")
        ? {
            minTurbidity: min(droneData.turbidity),
            maxTurbidity: max(droneData.turbidity),
            avgTurbidity: avg(droneData.turbidity),
            cntTurbidity: count(droneData.turbidity),
            stdTurbidity: sql<number>`STDDEV_SAMP(${droneData.turbidity})`.as(
              "stdTurbidity"
            ),
            varTurbidity: sql<number>`VAR_SAMP(${droneData.turbidity})`.as(
              "varTurbidity"
            ),
            p25Turbidity:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.turbidity})`.as(
                "p25Turbidity"
              ),
            p50Turbidity:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.turbidity})`.as(
                "p50Turbidity"
              ),
            p75Turbidity:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.turbidity})`.as(
                "p75Turbidity"
              )
          }
        : {}),
      ...(selectedFields.includes("chlorophyll")
        ? {
            minChlorophyll: min(droneData.chlorophyll),
            maxChlorophyll: max(droneData.chlorophyll),
            avgChlorophyll: avg(droneData.chlorophyll),
            cntChlorophyll: count(droneData.chlorophyll),
            stdChlorophyll:
              sql<number>`STDDEV_SAMP(${droneData.chlorophyll})`.as(
                "stdChlorophyll"
              ),
            varChlorophyll: sql<number>`VAR_SAMP(${droneData.chlorophyll})`.as(
              "varChlorophyll"
            ),
            p25Chlorophyll:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.chlorophyll})`.as(
                "p25Chlorophyll"
              ),
            p50Chlorophyll:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.chlorophyll})`.as(
                "p50Chlorophyll"
              ),
            p75Chlorophyll:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.chlorophyll})`.as(
                "p75Chlorophyll"
              )
          }
        : {}),
      ...(selectedFields.includes("oxygen")
        ? {
            minOxygen: min(droneData.oxygen),
            maxOxygen: max(droneData.oxygen),
            avgOxygen: avg(droneData.oxygen),
            cntOxygen: count(droneData.oxygen),
            stdOxygen: sql<number>`STDDEV_SAMP(${droneData.oxygen})`.as(
              "stdOxygen"
            ),
            varOxygen: sql<number>`VAR_SAMP(${droneData.oxygen})`.as(
              "varOxygen"
            ),
            p25Oxygen:
              sql<number>`PERCENTILE_DISC(0.25) WITHIN GROUP (ORDER BY ${droneData.oxygen})`.as(
                "p25Oxygen"
              ),
            p50Oxygen:
              sql<number>`PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY ${droneData.oxygen})`.as(
                "p50Oxygen"
              ),
            p75Oxygen:
              sql<number>`PERCENTILE_DISC(0.75) WITHIN GROUP (ORDER BY ${droneData.oxygen})`.as(
                "p75Oxygen"
              )
          }
        : {})
    })
    .from(droneData)
    .limit(3);

  return data;
};

export const postDroneData = async (row: dronePostReqType) => {
  const data = await db.insert(droneData).values(row);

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

export type oncStatsType = {
  minConductivity?: number | null;
  maxConductivity?: number | null;
  avgConductivity?: number | null;
  cntConductivity?: number | null;
  stdConductivity?: number | null;
  varConductivity?: number | null;
  p25Conductivity?: number | null;
  p50Conductivity?: number | null;
  p75Conductivity?: number | null;
  minDensity?: number | null;
  maxDensity?: number | null;
  avgDensity?: number | null;
  cntDensity?: number | null;
  stdDensity?: number | null;
  varDensity?: number | null;
  p25Density?: number | null;
  p50Density?: number | null;
  p75Density?: number | null;
  minSalinity?: number | null;
  maxSalinity?: number | null;
  avgSalinity?: number | null;
  cntSalinity?: number | null;
  stdSalinity?: number | null;
  varSalinity?: number | null;
  p25Salinity?: number | null;
  p50Salinity?: number | null;
  p75Salinity?: number | null;
  minPressure?: number | null;
  maxPressure?: number | null;
  avgPressure?: number | null;
  cntPressure?: number | null;
  stdPressure?: number | null;
  varPressure?: number | null;
  p25Pressure?: number | null;
  p50Pressure?: number | null;
  p75Pressure?: number | null;
  minTemperature?: number | null;
  maxTemperature?: number | null;
  avgTemperature?: number | null;
  cntTemperature?: number | null;
  stdTemperature?: number | null;
  varTemperature?: number | null;
  p25Temperature?: number | null;
  p50Temperature?: number | null;
  p75Temperature?: number | null;
  minTurbidity?: number | null;
  maxTurbidity?: number | null;
  avgTurbidity?: number | null;
  cntTurbidity?: number | null;
  stdTurbidity?: number | null;
  varTurbidity?: number | null;
  p25Turbidity?: number | null;
  p50Turbidity?: number | null;
  p75Turbidity?: number | null;
  minChlorophyll?: number | null;
  maxChlorophyll?: number | null;
  avgChlorophyll?: number | null;
  cntChlorophyll?: number | null;
  stdChlorophyll?: number | null;
  varChlorophyll?: number | null;
  p25Chlorophyll?: number | null;
  p50Chlorophyll?: number | null;
  p75Chlorophyll?: number | null;
  minOxygen?: number | null;
  maxOxygen?: number | null;
  avgOxygen?: number | null;
  cntOxygen?: number | null;
  stdOxygen?: number | null;
  varOxygen?: number | null;
  p25Oxygen?: number | null;
  p50Oxygen?: number | null;
  p75Oxygen?: number | null;
};
