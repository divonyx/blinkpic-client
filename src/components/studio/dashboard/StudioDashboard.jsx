import React, { useState, useEffect } from "react";
import WelcomeBanner from "./WelcomeBanner";
import StatsOverview from "./StatsOverview";
import ChartsOverview from "./ChartsOverview";
import RecentEvents from "./RecentEvents";
import LiveFaceFeed from "./LiveFaceFeed";
import dashboardService from "../../redux/services/studioServices/dashboardService";
import { Loader2 } from "lucide-react";

const StudioDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                const res = await dashboardService.getDashboardData();
                if (res?.success) {
                    setDashboardData(res.data);
                }
            } catch (err) {
                console.error("Failed to load dashboard data:", err);
                setError("Failed to load dashboard statistics.");
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="md:p-8 p-4">
                <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl p-6 text-sm font-semibold">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="md:p-8 p-4 space-y-8 relative">

            <WelcomeBanner photosThisWeek={dashboardData?.topCards?.photosUploaded?.thisWeek} />

            <StatsOverview stats={dashboardData?.topCards} />

            <ChartsOverview
                chartData={dashboardData?.guestActivityChart}
                storageUsage={dashboardData?.storageUsage}
            />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <RecentEvents />

                <LiveFaceFeed />
            </div>

        </div>
    );
};

export default StudioDashboard;