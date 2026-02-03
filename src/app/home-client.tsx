// import HistLineChart from "~/components/histLineChart";
// import LiveDataChart from "~/components/liveDataChart";
// import { ModeToggle } from "~/components/modeToggle";
// // import { getDateRange } from "~/server/db/calls";
// import { type DateRange} from "react-day-picker";
// import {useState} from "react";
//
// export async function HomePage() {
//   // const dateRange = await getDateRange();
//   // const startDate = dateRange[0]?.startDate;
//   // const endDate = dateRange[0]?.endDate;
//
//   const [dateRange, setDateRange] = useState<DateRange>();
//
//   // if (!startDate || !endDate) {
//   //   console.error("Date range is undefined or incomplete.");
//   //   return null;
//   // }
//
//   return (
//     <main className="">
//       <div className="p-6">
//         <HistLineChart
//           // startDate={startDate} endDate={endDate}
//           dateRange={dateRange}
//           onDateRangeChange={setDateRange}
//         />
//       </div>
//       <div className="p-6">
//         <LiveDataChart dateRange={dateRange} />
//       </div>
//       <div className="fixed bottom-4 right-4">
//         <ModeToggle />
//       </div>
//     </main>
//   );
// }

"use client";

import { useState } from "react";
import { type DateRange } from "react-day-picker";
import HistLineChart from "~/components/histLineChart";
import LiveDataChart from "~/components/liveDataChart";
import { ModeToggle } from "~/components/modeToggle";

export default function HomeClient() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  return (
    <main>
      <div className="p-6">
        <HistLineChart dateRange={dateRange} onDateRangeChange={setDateRange} />
      </div>

      <div className="p-6">
        <LiveDataChart dateRange={dateRange} />
      </div>

      <div className="fixed bottom-4 right-4">
        <ModeToggle />
      </div>
    </main>
  );
}

