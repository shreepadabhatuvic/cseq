"use client";

import React, { useEffect, useState } from "react";
import MultiLineChart from "./lineChart";
import {
  type oncDataSelect,
  getDroneStats,
  type oncStatsType,
  getDroneData
} from "~/server/db/calls";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { oncData } from "~/server/db/schema";
import { Separator } from "./ui/separator";
import { StatTable } from "./dataTable/statTable";
import { columns, type statTableType } from "~/components/dataTable/columns";

const LiveDataChart = () => {
  const [res, setRes] = useState<oncDataSelect[]>([]);
  const [statData, setStatData] = useState<statTableType[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([
    "temperature"
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dataPointsCall: Promise<oncDataSelect[]> = getDroneData(
          selectedFields
        ) as Promise<oncDataSelect[]>;

        const statsCall: Promise<oncStatsType[]> = getDroneStats(
          selectedFields
        ) as Promise<oncStatsType[]>;
        const [dataPoints, stats] = await Promise.all([
          dataPointsCall,
          statsCall
        ]);
        setRes(() => dataPoints);
        setStatData(() =>
          selectedFields.map((field) => {
            const component = field.charAt(0).toUpperCase() + field.slice(1);

            const min = `min${component}` as keyof oncStatsType;
            const max = `max${component}` as keyof oncStatsType;
            const avg = `avg${component}` as keyof oncStatsType;
            const cnt = `cnt${component}` as keyof oncStatsType;
            const std = `std${component}` as keyof oncStatsType;
            const var_ = `var${component}` as keyof oncStatsType;
            const p25 = `p25${component}` as keyof oncStatsType;
            const p50 = `p50${component}` as keyof oncStatsType;
            const p75 = `p75${component}` as keyof oncStatsType;

            return {
              component: component,
              min: stats[0]?.[min] ?? null,
              max: stats[0]?.[max] ?? null,
              avg: stats[0]?.[avg] ?? null,
              cnt: stats[0]?.[cnt] ?? null,
              std: stats[0]?.[std] ?? null,
              var: stats[0]?.[var_] ?? null,
              p25: stats[0]?.[p25] ?? null,
              p50: stats[0]?.[p50] ?? null,
              p75: stats[0]?.[p75] ?? null
            };
          })
        );
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData().catch((error) => {
      console.error("Unhandled promise rejection:", error);
    });

    const interval = setInterval(() => {
      fetchData().catch((error) => {
        console.error("Unhandled promise rejection:", error);
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedFields]);

  const handleCheckboxChange = (field: string) => {
    setSelectedFields((prevSelectedFields) => {
      if (prevSelectedFields.includes(field)) {
        return prevSelectedFields.filter((f) => f !== field);
      } else {
        return [...prevSelectedFields, field];
      }
    });
  };

  return (
    <Card className="right-20 top-10">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>Drone Data</CardTitle>
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="pl-15 pr-15 pb-2 pt-2">
                  Component
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.keys(oncData).map((field, idx) => {
                  if (field !== "date" && field !== "id") {
                    return (
                      <DropdownMenuCheckboxItem
                        key={idx}
                        checked={selectedFields.includes(field)}
                        onCheckedChange={() => handleCheckboxChange(field)}
                      >
                        {field}
                      </DropdownMenuCheckboxItem>
                    );
                  }
                  return null;
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <MultiLineChart
          data={res}
          selectedFields={selectedFields}
          aggregation={"hour"}
        />
        <Separator className="my-4" />
        <StatTable columns={columns} data={statData} />
      </CardContent>
    </Card>
  );
};

export default LiveDataChart;
