// "use client";
//
// import React, { useEffect, useState } from "react";
// import MultiLineChart from "./lineChart";
// import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuTrigger,
//   DropdownMenuCheckboxItem
// } from "./ui/dropdown-menu";
// import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover";
// import { Button } from "./ui/button";
// import { oncData } from "~/server/db/schema";
// import { Calendar } from "./ui/calendar";
// import { Calendar as CalendarIcon } from "lucide-react";
// import { type DateRange } from "react-day-picker";
// import { format, differenceInDays, differenceInMonths, set } from "date-fns";
// import { cn } from "~/lib/utils";
// import { Separator } from "./ui/separator";
// import { StatTable } from "./dataTable/statTable";
// import { columns, type statTableType } from "~/components/dataTable/columns";
// import { Switch } from "./ui/switch";
// import { Label } from "./ui/label";
// import { type predDataType, getPredictionData } from "~/server/fastapi/calls";
//
// // type HistLineChartProps = {
// //   startDate?: Date;
// //   endDate?: Date;
// // };
//
// type HistLineChartProps = {
//   dateRange?: DateRange | undefined;
//   onDateRangeChange: (range: DateRange | undefined) => void;
// };
//
//
// type PredRes = {
//   data: predDataType[];
//   fromDate: Date;
//   toDate: Date;
// };
//
//
// const HistLineChart = ({ dateRange, onDateRangeChange }: HistLineChartProps) => {
//   const [res, setRes] = useState<oncDataSelect[]>([]);
//   const [statData, setStatData] = useState<statTableType[]>([]);
//   const [selectedFields, setSelectedFields] = useState<string[]>([
//     "chlorophyll"
//   ]);
//   // const [dateRange, setDateRange] = useState<DateRange>({
//   //   from: startDate,
//   //   to: endDate
//   // });
//   const [aggregation, setAggregation] = useState<
//     "hour" | "day" | "month" | "year"
//   >("hour");
//   const [predictions, setPredictions] = useState(false);
//   const [displayMonth, setDisplayMonth] = useState<Date>(
//     dateRange?.from ?? new Date()
//   );
//
//   useEffect(() => {
//     if (!dateRange?.from || !dateRange?.to) return;
//
//     const daysDifference = differenceInDays(dateRange.to, dateRange.from);
//     const monthsDifference = differenceInMonths(dateRange.to, dateRange.from);
//
//     let aggregation: "hour" | "day" | "month" | "year" = "hour";
//     if (daysDifference <= 2) {
//       aggregation = "hour";
//     } else if (daysDifference > 2 && daysDifference <= 30) {
//       aggregation = "day";
//     } else if (monthsDifference > 1 && monthsDifference <= 30) {
//       aggregation = "month";
//     } else {
//       aggregation = "month";
//     }
//
//     setAggregation(() => aggregation);
//
//     const fetchData = async () => {
//       try {
//         if (!dateRange?.from || !dateRange?.to) {
//           return;
//         }
//
//         const res = await fetch("/api/onc-data", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             fields: selectedFields,
//             from: dateRange?.from?.toISOString(),
//             to: dateRange?.to?.toISOString()
//           })
//         });
//
//         const { data, stats } = await res.json();
//         setRes(data);
//         setStatData(mapStats(stats));
//
//         const statsCall: Promise<oncStatsType[]> = getStats(
//           selectedFields,
//           dateRange.from,
//           dateRange.to
//         ) as Promise<oncStatsType[]>;
//
//         let dataPoints: oncDataSelect[] | predDataType[];
//         let predData: PredRes;
//         let stats: oncStatsType[];
//         if (predictions) {
//           const predCall: Promise<PredRes> = getPredictionData(
//             selectedFields,
//             dateRange?.from ? dateRange.from : new Date(),
//             dateRange.to ? dateRange?.to : new Date()
//           ) as Promise<PredRes>;
//
//           [predData, stats] = await Promise.all([predCall, statsCall]);
//           onDateRangeChange ({ from: predData.fromDate, to: dateRange?.to });
//           dataPoints = predData.data;
//         } else {
//           const dataPointsCall: Promise<oncDataSelect[]> = getHistData(
//             selectedFields,
//             dateRange.from ? dateRange.from : new Date(),
//             dateRange.to ? dateRange.to : new Date()
//           ) as Promise<oncDataSelect[]>;
//
//           [dataPoints, stats] = await Promise.all([dataPointsCall, statsCall]);
//         }
//         if (dateRange.from) {
//           setDisplayMonth(dateRange.from);
//         }
//
//         setRes(() => dataPoints);
//         setStatData(() =>
//           selectedFields.map((field) => {
//             const component = field.charAt(0).toUpperCase() + field.slice(1);
//
//             const min = `min${component}` as keyof oncStatsType;
//             const max = `max${component}` as keyof oncStatsType;
//             const avg = `avg${component}` as keyof oncStatsType;
//             const cnt = `cnt${component}` as keyof oncStatsType;
//             const std = `std${component}` as keyof oncStatsType;
//             const var_ = `var${component}` as keyof oncStatsType;
//             const p25 = `p25${component}` as keyof oncStatsType;
//             const p50 = `p50${component}` as keyof oncStatsType;
//             const p75 = `p75${component}` as keyof oncStatsType;
//
//             return {
//               component: component,
//               min: stats[0]?.[min] ?? null,
//               max: stats[0]?.[max] ?? null,
//               avg: stats[0]?.[avg] ?? null,
//               cnt: stats[0]?.[cnt] ?? null,
//               std: stats[0]?.[std] ?? null,
//               var: stats[0]?.[var_] ?? null,
//               p25: stats[0]?.[p25] ?? null,
//               p50: stats[0]?.[p50] ?? null,
//               p75: stats[0]?.[p75] ?? null
//             };
//           })
//         );
//       } catch (error) {
//         console.error("Error fetching data:", error);
//       }
//     };
//
//     fetchData().catch((error) => {
//       console.error("Unhandled promise rejection:", error);
//     });
//   }, [selectedFields, dateRange.from, predictions, dateRange.to, onDateRangeChange]);
//
//   const handleCheckboxChange = (field: string) => {
//     setSelectedFields((prevSelectedFields) => {
//       if (prevSelectedFields.includes(field)) {
//         return prevSelectedFields.filter((f) => f !== field);
//       } else {
//         return [...prevSelectedFields, field];
//       }
//     });
//   };
//
//   const months = Array.from({ length: 12 }, (_, i) =>
//     format(new Date(2020, i, 1), "LLLL")
//   );
//
//   const years = Array.from({ length: 15 }, (_, i) => 2015 + i);
//
//
//   return (
//     <Card className="right-20 top-10">
//       <CardHeader>
//         <div className="flex items-center justify-between gap-4">
//           <CardTitle>ONC Data</CardTitle>
//           <div className="flex items-center gap-4">
//             <Label htmlFor="predictions">Predictions</Label>
//             <Switch
//               id="predictions"
//               checked={predictions}
//               onClick={() => {
//                 setPredictions((pred) => !pred);
//                 /*setDateRange((prev) => {
//                   const fromDate: Date | undefined = prev.to
//                     ? new Date(prev.to.getTime() - 100 * 24 * 60 * 60 * 1000)
//                     : undefined;
//                   console.log(fromDate);
//                   return { from: fromDate, to: prev.to };
//                 });*/
//               }}
//             />
//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button
//                   id="date"
//                   variant={"outline"}
//                   className={cn(
//                     "w-[300px] justify-start text-left font-normal",
//                     !dateRange && "text-muted-foreground"
//                   )}
//                 >
//                   <CalendarIcon className="mr-2 h-4 w-4" />
//                   {dateRange?.from ? (
//                     dateRange.to ? (
//                       <>
//                         {format(dateRange.from, "LLL dd, y")} -{" "}
//                         {format(dateRange.to, "LLL dd, y")}
//                       </>
//                     ) : (
//                       format(dateRange.from, "LLL dd, y")
//                     )
//                   ) : (
//                     <span>Pick a date</span>
//                   )}
//                 </Button>
//               </PopoverTrigger>
//               {/*<PopoverContent className="w-auto p-0" align="start">*/}
//               {/*  <Calendar*/}
//               {/*    initialFocus*/}
//               {/*    mode="range"*/}
//               {/*    defaultMonth={dateRange?.from}*/}
//               {/*    selected={dateRange}*/}
//               {/*    onSelect={(range) => {*/}
//               {/*      if (range) {*/}
//               {/*        setDateRange(range);*/}
//               {/*      }*/}
//               {/*    }}*/}
//               {/*    numberOfMonths={2}*/}
//               {/*  />*/}
//               {/*</PopoverContent>*/}
//               <PopoverContent className="w-auto p-4" align="start">
//                 {/* Month & Year selectors */}
//                 <div className="mb-3 flex gap-2">
//                   <select
//                     className="rounded border px-2 py-1 text-sm"
//                     value={displayMonth.getMonth()}
//                     onChange={(e) =>
//                       setDisplayMonth(
//                         new Date(
//                           displayMonth.getFullYear(),
//                           Number(e.target.value),
//                           1
//                         )
//                       )
//                     }
//                   >
//                     {months.map((m, idx) => (
//                       <option key={m} value={idx}>
//                         {m}
//                       </option>
//                     ))}
//                   </select>
//
//                   <select
//                     className="rounded border px-2 py-1 text-sm"
//                     value={displayMonth.getFullYear()}
//                     onChange={(e) =>
//                       setDisplayMonth(
//                         new Date(
//                           Number(e.target.value),
//                           displayMonth.getMonth(),
//                           1
//                         )
//                       )
//                     }
//                   >
//                     {years.map((y) => (
//                       <option key={y} value={y}>
//                         {y}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//
//                 {/* Calendar */}
//                 {/*<Calendar*/}
//                 {/*  mode="range"*/}
//                 {/*  month={displayMonth}*/}
//                 {/*  onMonthChange={setDisplayMonth}*/}
//                 {/*  selected={dateRange}*/}
//                 {/*  onSelect={(range) => {*/}
//                 {/*    if (range) setDateRange(range);*/}
//                 {/*  }}*/}
//                 {/*  numberOfMonths={2}*/}
//                 {/*/>*/}
//                 <Calendar
//                   mode="range"
//                   selected={dateRange}
//                   onSelect={(range)=>onDateRangeChange(range) }
//                   numberOfMonths={2}
//                 />
//               </PopoverContent>
//             </Popover>
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button variant="outline" className="pl-15 pr-15 pb-2 pt-2">
//                   Component
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent>
//                 {Object.keys(oncData).map((field, idx) => {
//                   if (field !== "date" && field !== "id") {
//                     return (
//                       <DropdownMenuCheckboxItem
//                         key={idx}
//                         checked={selectedFields.includes(field)}
//                         onCheckedChange={() => handleCheckboxChange(field)}
//                       >
//                         {field}
//                       </DropdownMenuCheckboxItem>
//                     );
//                   }
//                   return null;
//                 })}
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//         </div>
//       </CardHeader>
//       <CardContent>
//         <MultiLineChart
//           data={res}
//           selectedFields={selectedFields}
//           aggregation={aggregation}
//           predictions={predictions}
//         />
//         <Separator className="my-4" />
//         <StatTable columns={columns} data={statData} />
//       </CardContent>
//     </Card>
//   );
// };
//
// export default HistLineChart;

"use client";

import React, { useEffect, useState } from "react";
import MultiLineChart from "./lineChart";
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
import { StatTable } from "./dataTable/statTable";
import { columns, type statTableType } from "~/components/dataTable/columns";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";

/* ---------------- TYPES ---------------- */

type HistLineChartProps = {
  dateRange?: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
};

type ChartRow = {
  date: string;
  [key: string]: number | string | null;
};

type StatsRow = Record<string, number | null>;

type OncApiResponse = {
  data: ChartRow[];
  stats: StatsRow;
};

type PredictionApiResponse = {
  data: ChartRow[];
  fromDate: string;
  toDate: string;
  stats: StatsRow;
};

/* ---------------- COMPONENT ---------------- */

const HistLineChart = ({
  dateRange,
  onDateRangeChange
}: HistLineChartProps) => {

  type ChartPoint = {
    date: Date;
    temperature?: number | null;
    pressure?: number | null;
    salinity?: number | null;
    conductivity?: number | null;
    turbidity?: number | null;
    chlorophyll?: number | null;
    oxygen?: number | null;
  };

  const [res, setRes] = useState<ChartPoint[]>([]);

  const [statData, setStatData] = useState<statTableType[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([
    "chlorophyll"
  ]);
  const [aggregation, setAggregation] = useState<
    "hour" | "day" | "month" | "year"
  >("hour");
  const [predictions, setPredictions] = useState(false);
  const [displayMonth, setDisplayMonth] = useState<Date>(
    dateRange?.from ?? new Date()
  );

  useEffect(() => {
    if (!dateRange?.from || !dateRange?.to) return;

    const daysDiff = differenceInDays(dateRange.to, dateRange.from);
    const monthsDiff = differenceInMonths(dateRange.to, dateRange.from);

    if (daysDiff <= 2) setAggregation("hour");
    else if (daysDiff <= 30) setAggregation("day");
    else if (monthsDiff <= 30) setAggregation("month");
    else setAggregation("year");

    const fetchData = async (): Promise<void> => {
      const endpoint = predictions ? "/api/predictions" : "/api/onc-data";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: selectedFields,
          from: dateRange?.from?.toISOString(),
          to: dateRange?.to?.toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Failed to fetch historical data");
      }

      const json = (await response.json()) as
        | OncApiResponse
        | PredictionApiResponse;

      const data = json.data;
      const stats = json.stats;

      if ("fromDate" in json) {
        onDateRangeChange({
          from: new Date(json.fromDate),
          to: dateRange.to
        });
      }

      const normalized: ChartPoint[] = data.map((row) => {
        const { date, ...rest } = row;

        return {
          date: new Date(date),
          ...rest
        };
      });

      setRes(normalized);



      setStatData(
        selectedFields.map((field) => {
          const component = field.charAt(0).toUpperCase() + field.slice(1);

          return {
            component,
            min: stats[`min${component}`] ?? null,
            max: stats[`max${component}`] ?? null,
            avg: stats[`avg${component}`] ?? null,
            cnt: stats[`cnt${component}`] ?? null,
            std: stats[`std${component}`] ?? null,
            var: stats[`var${component}`] ?? null,
            p25: stats[`p25${component}`] ?? null,
            p50: stats[`p50${component}`] ?? null,
            p75: stats[`p75${component}`] ?? null
          };
        })
      );

      if (dateRange?.from) {
        setDisplayMonth(dateRange.from);
      }

    };

    fetchData().catch(console.error);
  }, [selectedFields, dateRange?.from, predictions, onDateRangeChange]);

  const handleCheckboxChange = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const months = Array.from({ length: 12 }, (_, i) =>
    format(new Date(2020, i, 1), "LLLL")
  );
  const years = Array.from({ length: 15 }, (_, i) => 2015 + i);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>ONC Data</CardTitle>

          <div className="flex items-center gap-4">
            <Label htmlFor="predictions">Predictions</Label>
            <Switch
              id="predictions"
              checked={predictions}
              onCheckedChange={() => setPredictions((p) => !p)}
            />

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-[300px] justify-start text-left font-normal",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from && dateRange?.to
                    ? `${format(dateRange.from, "LLL dd, y")} - ${format(
                        dateRange.to,
                        "LLL dd, y"
                      )}`
                    : "Pick a date"}
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-auto p-4" align="start">
                <div className="mb-3 flex gap-2">
                  <select
                    className="rounded border px-2 py-1 text-sm"
                    value={displayMonth.getMonth()}
                    onChange={(e) =>
                      setDisplayMonth(
                        new Date(
                          displayMonth.getFullYear(),
                          Number(e.target.value),
                          1
                        )
                      )
                    }
                  >
                    {months.map((m, i) => (
                      <option key={m} value={i}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <select
                    className="rounded border px-2 py-1 text-sm"
                    value={displayMonth.getFullYear()}
                    onChange={(e) =>
                      setDisplayMonth(
                        new Date(
                          Number(e.target.value),
                          displayMonth.getMonth(),
                          1
                        )
                      )
                    }
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <Calendar
                  mode="range"
                  month={displayMonth}
                  onMonthChange={setDisplayMonth}
                  selected={dateRange}
                  onSelect={onDateRangeChange}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Component</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.keys(oncData)
                  .filter((f) => f !== "date" && f !== "id")
                  .map((field) => (
                    <DropdownMenuCheckboxItem
                      key={field}
                      checked={selectedFields.includes(field)}
                      onCheckedChange={() => handleCheckboxChange(field)}
                    >
                      {field}
                    </DropdownMenuCheckboxItem>
                  ))}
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

