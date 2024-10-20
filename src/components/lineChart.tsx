"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { format } from "date-fns";
import React from "react";
import type { oncDataSelect } from "~/server/db/calls";

type lineChartProps = {
  data: oncDataSelect[];
  selectedFields: string[];
  aggregation?: "hour" | "day" | "month" | "year";
  predictions?: boolean;
};

const cMap = new Map([
  ["conductivity", "#377eb8"],
  ["density", "#984ea3"],
  ["salinity", "#4daf4a"],
  ["pressure", "#e41a1c"],
  ["temperature", "#ff7f00"],
  ["turbidity", "#a65628"],
  ["chlorophyll", "#8884d8"],
  ["oxygen", "#a6d854"]
]);

const MultiLineChart = ({
  data,
  selectedFields,
  aggregation,
  predictions
}: lineChartProps) => {
  if (!data) return null;
  return (
    <ResponsiveContainer width="100%" height={500}>
      <LineChart
        data={data}
        margin={{ top: 20, right: 50, left: 20, bottom: 20 }}
      >
        {selectedFields.map((field, idx) => {
          return (
            <Line
              type="monotone"
              dataKey={`${field}`}
              name={`${field}`}
              key={idx}
              dot={false}
              stroke={cMap.get(field)}
            />
          );
        })}
        {predictions &&
          selectedFields.map((field, idx) => {
            return (
              <Line
                type="monotone"
                dataKey={`pred_${field}`}
                name={`predicted ${field}`}
                key={idx + selectedFields.length}
                dot={true}
                stroke={cMap.get(field)}
              />
            );
          })}
        <YAxis />
        <XAxis
          dataKey="date"
          tickFormatter={(x) => {
            try {
              if (aggregation === "hour") {
                return format(new Date(x as Date), "dd MMM HH:mm");
              } else if (aggregation === "day") {
                return format(new Date(x as Date), "dd MMM");
              } else if (aggregation === "month") {
                return format(new Date(x as Date), "MMM yy");
              } else {
                return format(new Date(x as Date), "yyyy");
              }
            } catch (e) {
              console.log(e, x);
              return x as string;
            }
          }}
          padding={{ left: 30, right: 10 }}
        />
        <Tooltip />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default MultiLineChart;
