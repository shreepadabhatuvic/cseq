"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import React from "react";
import type { oncDataSelect } from "~/server/db/calls";

type lineChartProps = {
  data: oncDataSelect[];
  selectedFields: string[];
  aggregation?: "hour" | "day" | "month" | "year";
};

const generateRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const MultiLineChart = ({
  data,
  selectedFields,
  aggregation,
}: lineChartProps) => {
  if (!data) return null;
  return (
    <ResponsiveContainer width="100%" height={500}>
      <LineChart
        data={data}
        margin={{ top: 20, right: 50, left: 20, bottom: 20 }}
      >
        {selectedFields.map((field, idx) => (
          <Line
            type="monotone"
            dataKey={`${field}`}
            key={idx}
            name={`${field}`}
            dot={false}
            stroke={generateRandomColor()}
          />
        ))}
        <XAxis
          dataKey="date"
          tickFormatter={(x) => {
            if (aggregation === "hour") {
              return format(new Date(x as Date), "dd HH:mm");
            } else if (aggregation === "day") {
              return format(new Date(x as Date), "dd MMM");
            } else if (aggregation === "month") {
              return format(new Date(x as Date), "MMM yy");
            } else {
              return format(new Date(x as Date), "yyyy");
            }
          }}
        />
        <YAxis />
        <Tooltip />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default MultiLineChart;
