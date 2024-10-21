// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import {
  doublePrecision,
  index,
  pgTableCreator,
  serial,
  timestamp
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-typebox";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `${name}`);

export const oncData = createTable(
  "oncdata",
  {
    id: serial("id").primaryKey(),
    date: timestamp("date", { withTimezone: false, mode: "date" })
      .unique()
      .notNull(),
    conductivity: doublePrecision("Conductivity (S/m)"),
    density: doublePrecision("Density (kg/m3)"),
    salinity: doublePrecision("Salinity (psu)"),
    pressure: doublePrecision("Pressure (decibar)"),
    temperature: doublePrecision("Temperature (C)"),
    turbidity: doublePrecision("Turbidity (NTU)"),
    chlorophyll: doublePrecision("Chlorophyll (ug/l)"),
    oxygen: doublePrecision("Oxygen (ml/l)")
  },
  (record) => ({
    dateIdx: index("onc_date_index").on(record.date)
  })
);

export const droneData = createTable("dronedata", {
  id: serial("id").primaryKey(),
  date: timestamp("date", { withTimezone: false, mode: "date" })
    .unique()
    .notNull(),
  conductivity: doublePrecision("Conductivity (S/m)"),
  density: doublePrecision("Density (kg/m3)"),
  salinity: doublePrecision("Salinity (psu)"),
  pressure: doublePrecision("Pressure (decibar)"),
  temperature: doublePrecision("Temperature (C)"),
  turbidity: doublePrecision("Turbidity (NTU)"),
  chlorophyll: doublePrecision("Chlorophyll (ug/l)"),
  oxygen: doublePrecision("Oxygen Concentration (ml/l)"),
  pH: doublePrecision("pH"),
  depth: doublePrecision("Depth (m)"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  altitude: doublePrecision("altitude")
});

export const oncDataPreds = createTable(
  "oncdataPreds",
  {
    id: serial("id").primaryKey(),
    date: timestamp("date", { withTimezone: false, mode: "date" })
      .unique()
      .notNull(),
    conductivity: doublePrecision("Predicted Conductivity (S/m)"),
    density: doublePrecision("Predicted Density (kg/m3)"),
    salinity: doublePrecision("Predicted Salinity (psu)"),
    pressure: doublePrecision("Predicted Pressure (decibar)"),
    temperature: doublePrecision("Predicted Temperature (C)"),
    turbidity: doublePrecision("Predicted Turbidity (NTU)"),
    chlorophyll: doublePrecision("Predicted Chlorophyll (ug/l)"),
    oxygen: doublePrecision("Predicted Oxygen (ml/l)")
  },
  (record) => ({
    dateIdx: index("onc_pred_date_index").on(record.date)
  })
);

export const insertOncDataPredSchema = createInsertSchema(oncDataPreds);
