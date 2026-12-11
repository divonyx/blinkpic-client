import { Users, ScanFace, CheckCircle, Share2 } from 'lucide-react';

const Overview = ({ overview }) => {
    const kpis = [
        {
            title: "Live Events",
            value: Number(overview?.liveEvents?.value ?? 0).toLocaleString(),
            color: "from-rose-500 to-pink-500",
            icon: CheckCircle,
        },
        {
            title: "Total Photos",
            value: Number(overview?.totalPhotos?.value ?? 0).toLocaleString(),
            color: "from-amber-400 to-orange-500",
            icon: ScanFace,
        },
        {
            title: "Storage Used",
            value: overview?.storageUsed?.value ?? "0 MB",
            color: "from-emerald-400 to-teal-500",
            icon: Users,
        },
        {
            title: "Face Searches",
            value: Number(overview?.faceSearches?.value ?? 0).toLocaleString(),
            color: "from-purple-400 to-fuchsia-500",
            icon: Share2,
        }
    ];

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {kpis.map((kpi, index) => {
                    const Icon = kpi.icon;
                    return (
                        <div
                            key={kpi.title}
                            className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 relative overflow-hidden group animate-fade-in-up"
                            style={{ animationDelay: `${index * 60}ms` }}
                        >
                            <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center shadow-sm text-white`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">{kpi.title}</p>
                                </div>
                                <h3 className="text-3xl font-extrabold text-slate-800 mt-2">{kpi.value}</h3>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Overview;