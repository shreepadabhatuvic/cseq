import HistLineChart from "~/components/histLineChart";
import { ModeToggle } from "~/components/modeToggle";

const selectedFields = ["conductivity", "salinity", "temperature"];

export default function HomePage() {
  return (
    <main className="">
      <div className="p-6">
        <HistLineChart />
      </div>
      <div className="fixed bottom-4 right-4">
        <ModeToggle />
      </div>
    </main>
  );
}
