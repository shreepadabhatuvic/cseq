"use client";

import {
  LineChart,
  Line,
  //CartesianGrid,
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
};

const generateRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const MultiLineChart = ({ data, selectedFields }: lineChartProps) => {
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
        {/*<CartesianGrid stroke="#ccc" strokeDasharray="5 5" />*/}
        <XAxis
          dataKey="date"
          tickFormatter={(x) => `${format(x, "dd/MM/yy")}`}
        />
        <YAxis />
        <Tooltip />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default MultiLineChart;
