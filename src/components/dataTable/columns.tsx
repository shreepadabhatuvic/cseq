"use client";

import { ColumnDef } from "@tanstack/react-table";

export type statTableType = {
  component: string | null;
  min: number | null;
  max: number | null;
  avg: number | null;
  cnt: number | null;
  std: number | null;
  var: number | null;
  p25: number | null;
  p50: number | null;
  p75: number | null;
};

export const columns: ColumnDef<statTableType>[] = [
  {
    accessorKey: "component",
    header: "Component"
  },
  {
    accessorKey: "min",
    header: "Minimum"
  },
  {
    accessorKey: "max",
    header: "Maximum"
  },
  {
    accessorKey: "avg",
    header: "Average"
  },
  {
    accessorKey: "cnt",
    header: "Count"
  },
  {
    accessorKey: "std",
    header: "Standard Deviation"
  },
  {
    accessorKey: "var",
    header: "Variance"
  },
  {
    accessorKey: "p25",
    header: "25%"
  },
  {
    accessorKey: "p50",
    header: "50%"
  },
  {
    accessorKey: "p75",
    header: "75%"
  }
];
