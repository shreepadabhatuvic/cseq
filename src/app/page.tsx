import HistLineChart from "~/components/histLineChart";
import LiveDataChart from "~/components/liveDataChart";
import { ModeToggle } from "~/components/modeToggle";
import { getDateRange } from "~/server/db/calls";

export default async function HomePage() {
  const dateRange = await getDateRange();
  const startDate = dateRange[0]?.startDate;
  const endDate = dateRange[0]?.endDate;
  console.log(startDate, endDate);

  if (!startDate || !endDate) {
    console.error("Date range is undefined or incomplete.");
    return null;
  }

  return (
    <main className="">
      <div className="p-6">
        <HistLineChart startDate={startDate} endDate={endDate} />
      </div>
      <div className="p-6">
        <LiveDataChart />
      </div>
      <div className="fixed bottom-4 right-4">
        <ModeToggle />
      </div>
    </main>
  );
}
