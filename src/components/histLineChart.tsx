"use client";

import React, { useEffect, useState } from "react";
import MultiLineChart from "./lineChart";
import {
  getHistData,
  type oncDataSelect,
  getStats,
  type oncStatsType
} from "~/server/db/calls";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem
} from "./ui/dropdown-menu";
import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover";
import { Button } from "./ui/button";
import { oncData } from "~/server/db/schema";
import { Calendar } from "./ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { type DateRange } from "react-day-picker";
import { format, differenceInDays, differenceInMonths, set } from "date-fns";
import { cn } from "~/lib/utils";
import { Separator } from "./ui/separator";
import { StatTable } from "./dataTable/statTable";
import { columns, type statTableType } from "~/components/dataTable/columns";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { type predDataType, getPredictionData } from "~/server/fastapi/calls";

type HistLineChartProps = {
  startDate?: Date;
  endDate?: Date;
};

type PredRes = {
  data: predDataType[];
  fromDate: Date;
  toDate: Date;
};

const HistLineChart = ({ startDate, endDate }: HistLineChartProps) => {
  const [res, setRes] = useState<oncDataSelect[]>([]);
  const [statData, setStatData] = useState<statTableType[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([
    "chlorophyll"
  ]);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startDate,
    to: endDate
  });
  const [aggregation, setAggregation] = useState<
    "hour" | "day" | "month" | "year"
  >("hour");
  const [predictions, setPredictions] = useState(false);

  useEffect(() => {
    const daysDifference = differenceInDays(dateRange.to!, dateRange.from!);
    const monthsDifference = differenceInMonths(dateRange.to!, dateRange.from!);
    let aggregation: "hour" | "day" | "month" | "year" = "hour";
    if (daysDifference <= 2) {
      aggregation = "hour";
    } else if (daysDifference > 2 && daysDifference <= 30) {
      aggregation = "day";
    } else if (monthsDifference > 1 && monthsDifference <= 30) {
      aggregation = "month";
    } else {
      aggregation = "month";
    }

    setAggregation(() => aggregation);

    const fetchData = async () => {
      try {
        const statsCall: Promise<oncStatsType[]> = getStats(
          selectedFields,
          dateRange.from!,
          dateRange.to!
        ) as Promise<oncStatsType[]>;

        let dataPoints: oncDataSelect[] | predDataType[];
        let predData: PredRes;
        let stats: oncStatsType[];
        if (predictions) {
          const predCall: Promise<PredRes> = getPredictionData(
            selectedFields,
            dateRange.from ? dateRange.from : new Date(),
            dateRange.to ? dateRange.to : new Date()
          ) as Promise<PredRes>;

          [predData, stats] = await Promise.all([predCall, statsCall]);
          setDateRange((prev) => ({ from: predData.fromDate, to: prev.to }));
          dataPoints = predData.data;
        } else {
          const dataPointsCall: Promise<oncDataSelect[]> = getHistData(
            selectedFields,
            dateRange.from ? dateRange.from : new Date(),
            dateRange.to ? dateRange.to : new Date()
          ) as Promise<oncDataSelect[]>;

          [dataPoints, stats] = await Promise.all([dataPointsCall, statsCall]);
        }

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
  }, [selectedFields, dateRange, predictions]);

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
          <CardTitle>ONC Data</CardTitle>
          <div className="flex items-center gap-4">
            <Label htmlFor="predictions">Predictions</Label>
            <Switch
              id="predictions"
              checked={predictions}
              onClick={() => {
                setPredictions((pred) => !pred);
                /*setDateRange((prev) => {
                  const fromDate: Date | undefined = prev.to
                    ? new Date(prev.to.getTime() - 100 * 24 * 60 * 60 * 1000)
                    : undefined;
                  console.log(fromDate);
                  return { from: fromDate, to: prev.to };
                });*/
              }}
            />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-[300px] justify-start text-left font-normal",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range) => {
                    if (range) {
                      setDateRange(range);
                    }
                  }}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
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
          aggregation={aggregation}
          predictions={predictions}
        />
        <Separator className="my-4" />
        <StatTable columns={columns} data={statData} />
      </CardContent>
    </Card>
  );
};

export default HistLineChart;
