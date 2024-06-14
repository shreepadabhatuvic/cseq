// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import { sql } from "drizzle-orm";
import {
  doublePrecision,
  index,
  integer,
  pgTableCreator,
  primaryKey,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `${name}`);

export const oncData = createTable("oncdata", {
  id: serial("id").primaryKey(),
  date: timestamp("date", { withTimezone: false, mode: "date" }).unique().notNull(),
  conductivity: doublePrecision("Conductivity (S/m)"),
  density: doublePrecision("Density (kg/m3)"),
  salinity: doublePrecision("Practical Salinity (psu)"),
  pressure: doublePrecision("Pressure (decibar)"),
  temperature: doublePrecision("Temperature (C)"),
  turbidity: doublePrecision("Turbidity (NTU)"),
  chlorophyll: doublePrecision("Chlorophyll (ug/l)"),
  oxygen: doublePrecision("Oxygen Concentration Corrected (ml/l)")
},
  (record) => ({
    dateIdx: index('date_index').on(record.date)
})
)

export type oncDataType = typeof oncData.$inferSelect;

