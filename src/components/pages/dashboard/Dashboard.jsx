import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import studioService from "../../redux/services/adminServices/studioService";
import dashboardService from "../../redux/services/adminServices/dashboardService";
import {
  Building2, CalendarDays, DollarSign,
  Image, ChevronRight, Activity, TrendingUp,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [latestStudios, setLatestStudios] = useState([]);
  const [studiosLoading, setStudiosLoading] = useState(false);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [totalSubscribers, setTotalSubscribers] = useState(0);
  const [calculatedMRR, setCalculatedMRR] = useState(0);

  useEffect(() => {
    const calculateRevenueStats = async () => {
      try {
        const res = await studioService.getAllStudios({ page: 1, limit: 1000 });
        const studiosList = res.data || [];

        let subsCount = 0;
        let revenueSum = 0;

        studiosList.forEach(studio => {
          if (studio.status === "active" && studio.subscriptionPlan) {
            subsCount += 1;
            const price = parseFloat(studio.subscriptionPlan.price || 0);
            if (!isNaN(price)) {
              revenueSum += price;
            }
          }
        });

        setTotalSubscribers(subsCount);
        setCalculatedMRR(revenueSum);
      } catch (err) {
        console.error("Failed to calculate monthly revenue stats:", err);
      }
    };
    calculateRevenueStats();
  }, []);

  useEffect(() => {
    const fetchLatestStudios = async () => {
      setStudiosLoading(true);
      try {
        const res = await studioService.getAllStudios({
          page: 1,
          limit: 5,
          sort: "latest"
        });
        setLatestStudios(res.data || []);
      } catch (err) {
        console.error("Failed to load latest studios:", err);
      } finally {
        setStudiosLoading(false);
      }
    };
    fetchLatestStudios();
  }, []);

  useEffect(() => {
    const fetchActivities = async () => {
      setActivitiesLoading(true);

      try {
        const res = await dashboardService.getRecentActivities();

        if (res?.success) {
          setActivities(res.data || []);
        }
      } catch (error) {
        console.error("Failed to load activities:", error);
      } finally {
        setActivitiesLoading(false);
      }
    };
    fetchActivities();
  }, []);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setStatsLoading(true);

      try {
        const res = await dashboardService.getDashboardStats();

        if (res?.success) {
          setDashboardStats(res.data);
        }
      } catch (error) {
        console.error("Failed to load dashboard stats:", error);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  const getStudioInitials = (name) => {
    if (!name) return "??";
    const words = name.trim().split(" ");
    return words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase();
  };

  const avatarColors = [
    "bg-indigo-100 text-indigo-700 border-indigo-200",
    "bg-purple-100 text-purple-700 border-purple-200",
    "bg-blue-100 text-blue-700 border-blue-200",
    "bg-emerald-100 text-emerald-700 border-emerald-200",
    "bg-amber-100 text-amber-700 border-amber-200",
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case "settings_updated":
        return {
          icon: <Activity className="w-4 h-4 text-indigo-600" />,
          bg: "bg-indigo-100",
        };

      case "studio_created":
        return {
          icon: <Building2 className="w-4 h-4 text-emerald-600" />,
          bg: "bg-emerald-100",
        };

      case "subscription_upgraded":
        return {
          icon: <TrendingUp className="w-4 h-4 text-purple-600" />,
          bg: "bg-purple-100",
        };

      default:
        return {
          icon: <Activity className="w-4 h-4 text-slate-600" />,
          bg: "bg-slate-100",
        };
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);

    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / (1000 * 60));

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin} min ago`;

    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hr ago`;

    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} day ago`;
  };

  const stats = dashboardStats || {};

  const activeStudios = stats.activeStudios || {};
  const platformEvents = stats.platformEvents || {};
  const photosStored = stats.photosStored || {};
  const storageCapacity = stats.storageCapacity || {};
  const monthlyRevenue = stats.monthlyRevenue || {};

  return (
    <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">Platform overview and performance indicators</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-bl-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Studios</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{activeStudios.value ?? 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <Building2 className="text-indigo-600 w-5 h-5" />
              </div>
            </div>

          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-bl-3xl group-hover:bg-blue-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Platform Events</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{platformEvents.value ?? 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                <CalendarDays className="text-blue-600 w-5 h-5" />
              </div>
            </div>

          </div>

        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-bl-3xl group-hover:bg-purple-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Photos Stored</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{photosStored.value || "0"}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                <Image className="text-purple-600 w-5 h-5" />
              </div>
            </div>

          </div>

        </div>

        {/* Monthly Revenue (MRR) */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-3xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Revenue</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">${calculatedMRR || monthlyRevenue.value || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <DollarSign className="text-emerald-600 w-5 h-5" />
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Main Breakdown & Lists Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">

          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Latest Studios</h2>
              <p className="text-xs text-slate-400 mt-0.5">Most recently registered studios</p>
            </div>
          </div>

          <div className="hidden md:grid grid-cols-12 px-6 py-2.5 bg-slate-50 border-b border-slate-100">
            <div className="col-span-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">#</div>
            <div className="col-span-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Studio</div>
            <div className="col-span-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Plan</div>
            <div className="col-span-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wide text-center">Events</div>
            <div className="col-span-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wide text-center">Photos</div>
            <div className="col-span-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wide text-right">Status</div>
          </div>

          <div className="hidden md:block flex-1">
            {studiosLoading ? (
              <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : latestStudios.length === 0 ? (
              <div className="py-14 flex flex-col items-center justify-center text-center">
                <span className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-3">
                  <Building2 size={22} className="text-slate-400" />
                </span>
                <p className="text-sm font-semibold text-slate-700">No studios yet</p>
                <p className="text-xs text-slate-400 mt-1">New registrations will appear here.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {latestStudios.map((studio, i) => {
                  const planRaw = studio.subscriptionPlan;
                  const plan = planRaw && typeof planRaw === "object" ? (planRaw.planName || "None") : (planRaw || "None");
                  const planColors = {
                    Enterprise: "bg-purple-100 text-purple-700 border-purple-200",
                    Premium: "bg-indigo-100 text-indigo-700 border-indigo-200",
                    Pro: "bg-blue-100 text-blue-700 border-blue-200",
                    Basic: "bg-sky-100 text-sky-700 border-sky-200",
                    None: "bg-slate-100 text-slate-500 border-slate-200",
                  };
                  let statusLabel = "Active";
                  let statusClass = "bg-emerald-100 text-emerald-700 border-emerald-200";
                  let dotClass = "bg-emerald-500";
                  if (studio.status === "pending") {
                    statusLabel = "Pending";
                    statusClass = "bg-amber-100 text-amber-700 border-amber-200";
                    dotClass = "bg-amber-400";
                  }
                  if (studio.status === "rejected") {
                    statusLabel = "Suspended";
                    statusClass = "bg-red-100 text-red-700 border-red-200";
                    dotClass = "bg-red-500";
                  }

                  const initials = getStudioInitials(studio.studioName || studio.fullName);
                  const avatarClass = avatarColors[i % avatarColors.length];

                  return (
                    <div
                      key={studio._id || i}
                      className="grid grid-cols-12 px-6 py-3 items-center hover:bg-slate-50/80 transition-colors group cursor-default"
                    >
                      <div className="col-span-1">
                        <span className="text-xs font-bold text-slate-400 w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                          {i + 1}
                        </span>
                      </div>

                      <div className="col-span-4 flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 border ${avatarClass}`}>
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-indigo-600 transition-colors leading-tight">
                            {studio.studioName || studio.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate leading-tight mt-0.5">{studio.email}</p>
                        </div>
                      </div>

                      <div className="col-span-2">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border ${planColors[plan] || planColors.None}`}>
                          {plan}
                        </span>
                      </div>

                      <div className="col-span-2 text-center">
                        <span className="text-sm font-bold text-slate-700">{studio.totalEvents ?? 0}</span>
                      </div>

                      <div className="col-span-2 text-center">
                        <span className="text-sm text-slate-500">{studio.totalPhotos ?? 0}</span>
                      </div>

                      <div className="col-span-1 flex justify-end">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${statusClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mobile Studio Cards */}
          <div className="md:hidden p-4 space-y-3">
            {studiosLoading ? (
              <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : latestStudios.length === 0 ? (
              <div className="py-14 flex flex-col items-center justify-center text-center">
                <span className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-3">
                  <Building2 size={22} className="text-slate-400" />
                </span>
                <p className="text-sm font-semibold text-slate-700">No studios yet</p>
                <p className="text-xs text-slate-400 mt-1">New registrations will appear here.</p>
              </div>
            ) : (
              latestStudios.map((studio, i) => {
                const planRaw = studio.subscriptionPlan;

                const plan =
                  planRaw && typeof planRaw === "object"
                    ? planRaw.planName || "None"
                    : planRaw || "None";

                const initials = getStudioInitials(
                  studio.studioName || studio.fullName
                );

                return (
                  <div
                    key={studio._id || i}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                        {initials}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 truncate">
                          {studio.studioName || studio.fullName}
                        </p>

                        <p className="text-xs text-slate-500 truncate">
                          {studio.email}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <p className="text-[11px] text-slate-400">Plan</p>
                        <p className="text-sm font-medium">{plan}</p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Events</p>
                        <p className="text-sm font-medium">
                          {studio.totalEvents ?? 0}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Photos</p>
                        <p className="text-sm font-medium">
                          {studio.totalPhotos ?? 0}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Status</p>
                        <p className="text-sm font-medium capitalize">
                          {studio.status || "active"}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className=" px-6 py-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/50" >
            <p className="text-xs text-slate-400">Showing latest {latestStudios.length} registrations</p>
            <button
              onClick={() => navigate("/admin/studios")}
              className="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors inline-flex items-center gap-1"
            >
              View All Studios <ChevronRight size={13} />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Recent Platform Activity</h2>
            <p className="text-xs text-slate-500 mt-0.5">Timeline events of core nodes</p>
          </div>

          <div className="p-5 overflow-y-auto max-h-[420px] custom-scrollbar">
            {activitiesLoading ? (
              <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : activities.length === 0 ? (
              <div className="py-14 flex flex-col items-center justify-center text-center">
                <span className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-3">
                  <Activity size={22} className="text-slate-400" />
                </span>
                <p className="text-sm font-semibold text-slate-700">No recent activity</p>
                <p className="text-xs text-slate-400 mt-1">Platform events will show up here.</p>
              </div>
            ) : (
              <div className="relative pl-12 space-y-6 before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                {activities.map((activity) => {
                  const activityData = getActivityIcon(activity.type);
                  return (
                    <div key={activity._id} className="relative group">
                      <div
                        className={`absolute -left-10 top-0.5 w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white ${activityData.bg}`}
                      >
                        {activityData.icon}
                      </div>

                      <div className="space-y-0.5 pl-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">
                            {activity.title}
                          </p>

                          <span className="text-[10px] text-slate-400 whitespace-nowrap">
                            {formatTimeAgo(activity.createdAt)}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 leading-normal">
                          {activity.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;