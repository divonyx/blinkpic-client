import StatsCard from "../../ui/StatsCard";
import { Calendar, Image as ImageIcon, CheckCircle2, CalendarDays } from "lucide-react";

const StatsOverview = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <StatsCard
        title="Active events"
        value={Number(stats?.activeEvents?.value ?? 0).toLocaleString()}
        icon={<Calendar className="text-rose-500" />}
        change={`↑ ${stats?.activeEvents?.thisMonth ?? 0}`}
        subtitle="this month"
      />
      <StatsCard
        title="Photos uploaded"
        value={Number(stats?.photosUploaded?.value ?? 0).toLocaleString()}
        icon={<ImageIcon className="text-pink-500" />}
        change={`↑ ${Number(stats?.photosUploaded?.thisWeek ?? 0).toLocaleString()}`}
        subtitle="this week"
      />
      <StatsCard
        title="Match Success"
        value={stats?.matchSuccess?.value ?? "100%"}
        icon={<CheckCircle2 className="text-emerald-500" />}
        change="Live activity"
        subtitle="successful matches"
        positive={true}
      />
      {/* <StatsCard
        title="Total Events"
        value={Number(stats?.totalEvents?.value ?? 0).toLocaleString()}
        icon={<CalendarDays className="text-violet-500" />}
        change="All time"
        subtitle="created galleries"
        positive={true}
      /> */}
    </div>
  );
};

export default StatsOverview;