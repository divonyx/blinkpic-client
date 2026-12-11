import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Overview from './Overview';
import Events from './Events';
import analyticsServices from '../../redux/services/studioServices/analyticsServices';

const Analytics = () => {
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadOverview = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await analyticsServices.getOverviewAnalytics();
                if (res?.success) {
                    setOverview(res.data);
                }
            } catch (err) {
                console.error("Failed to load analytics overview", err);
                setError("Unable to load analytics overview.");
            } finally {
                setLoading(false);
            }
        };
        loadOverview();
    }, []);

    return (
        <div className="md:p-8 p-4 mx-auto h-full flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 shrink-0">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-800">Studio Insights</h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Business intelligence and gallery engagement metrics.
                    </p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl p-6 text-sm font-semibold">
                        {error}
                    </div>
                ) : (
                    <Overview overview={overview} />
                )}
                <Events />
            </div>
        </div>
    );
};

export default Analytics;