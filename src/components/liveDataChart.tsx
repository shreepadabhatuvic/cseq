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
// import { Button } from "./ui/button";
// import { oncData } from "~/server/db/schema";
// import { Separator } from "./ui/separator";
// import { StatTable } from "./dataTable/statTable";
// import { columns, type statTableType } from "~/components/dataTable/columns";
// import { DateRange } from "react-day-picker";
// import {
//   getDroneData,
//   getDroneStats,
//   oncDataSelect,
//   oncStatsType
// } from "~/server/db/calls";
//
// type LiveDataChartProps = {
//   dateRange?: DateRange;
// };
//
// const LiveDataChart = ({dateRange}: LiveDataChartProps) => {
//   const [res, setRes] = useState<oncDataSelect[]>([]);
//   const [statData, setStatData] = useState<statTableType[]>([]);
//   const [selectedFields, setSelectedFields] = useState<string[]>([
//     "temperature"
//   ]);
//
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const res = await fetch("/api/drone-read", {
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
//
//         const dataPointsCall: Promise<oncDataSelect[]> = getDroneData(
//           selectedFields,
//           dateRange?.from,
//           dateRange?.to
//         ) as Promise<oncDataSelect[]>;
//
//         const statsCall: Promise<oncStatsType[]> = getDroneStats(
//           selectedFields,
//           dateRange?.from,
//           dateRange?.to
//         ) as Promise<oncStatsType[]>;
//         const [dataPoints, stats] = await Promise.all([
//           dataPointsCall,
//           statsCall
//         ]);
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
//
//     const interval = setInterval(() => {
//       fetchData().catch((error) => {
//         console.error("Unhandled promise rejection:", error);
//       });
//     }, 5000);
//
//     return () => clearInterval(interval);
//   }, [selectedFields, dateRange]);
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
//   return (
//     <Card className="right-20 top-10">
//       <CardHeader>
//         <div className="flex items-center justify-between gap-4">
//           <CardTitle>Drone Data</CardTitle>
//           <div className="flex items-center gap-4">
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
//           aggregation={"hour"}
//         />
//         <Separator className="my-4" />
//         <StatTable columns={columns} data={statData} />
//       </CardContent>
//     </Card>
//   );
// };
//
// export default LiveDataChart;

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
import { Button } from "./ui/button";
import { oncData } from "~/server/db/schema";
import { Separator } from "./ui/separator";
import { StatTable } from "./dataTable/statTable";
import { columns, type statTableType } from "~/components/dataTable/columns";
import { DateRange } from "react-day-picker";

/* ---------------- TYPES ---------------- */

type LiveDataChartProps = {
  dateRange?: DateRange;
};

type ChartRow = {
  date: string;
  [key: string]: number | string | null;
};

type StatsRow = Record<string, number | null>;

type DroneReadApiResponse = {
  data: ChartRow[];
  stats: StatsRow;
};

/* ---------------- COMPONENT ---------------- */

const LiveDataChart = ({ dateRange }: LiveDataChartProps) => {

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
    "temperature"
  ]);

  useEffect(() => {
    const fetchData = async (): Promise<void> => {
      const response = await fetch("/api/drone-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: selectedFields,
          from: dateRange?.from?.toISOString(),
          to: dateRange?.to?.toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Failed to fetch drone data");
      }

      const json = (await response.json()) as DroneReadApiResponse;
      const { data, stats } = json;

      const normalized: ChartPoint[] = data.map((row) => {
        const { date, ...rest } = row;

        return {
          date: new Date(date), // number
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
    };

    fetchData().catch(console.error);

    const intervalId: ReturnType<typeof setInterval> = setInterval(() => {
      fetchData().catch(console.error);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [selectedFields, dateRange]);

  const handleCheckboxChange = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>Drone Data</CardTitle>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Component</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {Object.keys(oncData).map((field) =>
                field !== "date" && field !== "id" ? (
                  <DropdownMenuCheckboxItem
                    key={field}
                    checked={selectedFields.includes(field)}
                    onCheckedChange={() => handleCheckboxChange(field)}
                  >
                    {field}
                  </DropdownMenuCheckboxItem>
                ) : null
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent>
        <MultiLineChart
          data={res}
          selectedFields={selectedFields}
          aggregation="hour"
        />

        <Separator className="my-4" />

        <StatTable columns={columns} data={statData} />
      </CardContent>
    </Card>
  );
};

export default LiveDataChart;

