"use client";

import React, { useEffect, useState } from "react";
import MultiLineChart from "./lineChart";
import { getHistData, type oncDataSelect, getStats } from "~/server/db/calls";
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
import { format, differenceInDays, differenceInMonths } from "date-fns";
import { cn } from "~/lib/utils";
import { Separator } from "./ui/separator";

type HistLineChartProps = {
  startDate?: Date;
  endDate?: Date;
};

const HistLineChart = ({ startDate, endDate }: HistLineChartProps) => {
  const [res, setRes] = useState<oncDataSelect[]>([]);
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
      aggregation = "year";
    }

    setAggregation(() => aggregation);

    const fetchData = async () => {
      try {
        const dataPointsCall: Promise<oncDataSelect[]> = getHistData(
          selectedFields,
          dateRange.from ? dateRange.from : new Date(),
          dateRange.to ? dateRange.to : new Date()
        ) as Promise<oncDataSelect[]>;

        const statsCall = getStats(
          selectedFields,
          dateRange.from!,
          dateRange.to!
        );
        const [dataPoints, stats] = await Promise.all([
          dataPointsCall,
          statsCall
        ]);
        setRes(() => dataPoints);
        console.log(stats);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData().catch((error) => {
      console.error("Unhandled promise rejection:", error);
    });
  }, [selectedFields, dateRange]);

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
          <CardTitle>Historical Data</CardTitle>
          <div className="flex items-center gap-4">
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
        />
      </CardContent>
      <div className="flex items-center justify-center">
        <Separator className="w-11/12" />
        <CardContent></CardContent>
      </div>
    </Card>
  );
};

export default HistLineChart;
