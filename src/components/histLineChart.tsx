"use client";

import React from "react";
import MultiLineChart from "./lineChart";
import {
  getDateRange,
  getHistData,
  type oncDataSelect,
} from "~/server/db/calls";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { oncData } from "~/server/db/schema";
import { Calendar } from "./ui/calendar";
import { type DateRange } from "react-day-picker";
import { subDays } from "date-fns";

const HistLineChart = () => {
  const [res, setRes] = React.useState<oncDataSelect[]>([]);
  const [selectedFields, setSelectedFields] = React.useState<string[]>([
    "chlorophyll",
  ]);
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  React.useEffect(() => {
    const dateRange = async () => {
      try {
        const result = await getDateRange();
        setDateRange(() => {
          if (result[0]?.startDate && result[0].endDate) {
            return {
              from: new Date(result[0].startDate),
              to: new Date(result[0].endDate),
            };
          }
          return undefined;
        });
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    const fetchData = async () => {
      try {
        const rangeRes = await getDateRange();
        if (rangeRes[0]?.startDate && rangeRes[0].endDate) {
          const result = await getHistData(
            selectedFields,
            rangeRes[0].startDate,
            rangeRes[0].endDate,
          );
          setDateRange(() => {
            if (rangeRes[0]?.startDate && rangeRes[0].endDate) {
              return {
                from: new Date(rangeRes[0].startDate),
                to: new Date(rangeRes[0].endDate),
              };
            }
            return undefined;
          });
          setRes(() => result);
        } else {
          console.error("Date range is undefined or incomplete.");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    dateRange().catch((error) => {
      console.error("Unhandled promise rejection:", error);
    });

    fetchData().catch((error) => {
      console.error("Unhandled promise rejection:", error);
    });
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
          <CardTitle>Historical Data</CardTitle>
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="pl-15 pr-15 pb-2 pt-2">
                  Range
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <Calendar
                  mode="range"
                  numberOfMonths={2}
                  disabled={{ after: new Date() }}
                  selected={dateRange}
                  onSelect={setDateRange}
                  defaultMonth={dateRange?.from}
                />
              </DropdownMenuContent>
            </DropdownMenu>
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
        <MultiLineChart data={res} selectedFields={selectedFields} />
      </CardContent>
    </Card>
  );
};

export default HistLineChart;
