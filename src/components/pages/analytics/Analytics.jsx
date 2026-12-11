import { useState, useMemo } from "react";
import StatsCard from "../../ui/StatsCard";
import {
    TrendingUp, Building2, CalendarDays,
    Image as ImageIcon, Download, MapPin, Globe,
} from "lucide-react";
import {
    ResponsiveContainer, AreaChart, Area, BarChart,
    Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";

const TIMEFRAME_DATA = {
    "30days": {
        stats: {
            studios: { value: "382", change: "+12.4%", positive: true },
            events: { value: "1,248", change: "+18.2%", positive: true },
            searches: { value: "48,290", change: "+24.5%", positive: true },
            uploads: { value: "128.4K", change: "+15.8%", positive: true },
        },
        studiosEventsChart: [
            { name: "Day 05", studios: 340, events: 920 },
            { name: "Day 10", studios: 352, events: 980 },
            { name: "Day 15", studios: 360, events: 1040 },
            { name: "Day 20", studios: 371, events: 1120 },
            { name: "Day 25", studios: 378, events: 1190 },
            { name: "Day 30", studios: 382, events: 1248 },
        ],
        uploadsDownloadsChart: [
            { name: "Week 1", uploads: 28000, downloads: 14000 },
            { name: "Week 2", uploads: 32000, downloads: 18000 },
            { name: "Week 3", uploads: 31000, downloads: 22000 },
            { name: "Week 4", uploads: 37400, downloads: 28200 },
        ],
        faceSearchChart: [
            { name: "Day 05", volume: 1200 },
            { name: "Day 10", volume: 1350 },
            { name: "Day 15", volume: 1480 },
            { name: "Day 20", volume: 1620 },
            { name: "Day 25", volume: 1740 },
            { name: "Day 30", volume: 1890 },
        ],
        guestRegistrationChart: [
            { name: "Day 05", registration: 1100 },
            { name: "Day 10", registration: 1320 },
            { name: "Day 15", registration: 1540 },
            { name: "Day 20", registration: 1980 },
            { name: "Day 25", registration: 2210 },
            { name: "Day 30", registration: 2542 },
        ],
        featureUsage: [
            { name: "AI Face Search", value: 48290, color: "#6366f1" },
            { name: "Manual Browse", value: 24120, color: "#a855f7" },
            { name: "Photo Downloads", value: 38240, color: "#0ea5e9" },
        ],
    },
    "6months": {
        stats: {
            studios: { value: "412", change: "+24.8%", positive: true },
            events: { value: "8,920", change: "+32.4%", positive: true },
            searches: { value: "294,820", change: "+45.2%", positive: true },
            uploads: { value: "840.2K", change: "+38.4%", positive: true },
        },
        studiosEventsChart: [
            { name: "Jan", studios: 310, events: 5800 },
            { name: "Feb", studios: 330, events: 6400 },
            { name: "Mar", studios: 350, events: 7100 },
            { name: "Apr", studios: 375, events: 7800 },
            { name: "May", studios: 395, events: 8300 },
            { name: "Jun", studios: 412, events: 8920 },
        ],
        uploadsDownloadsChart: [
            { name: "Jan", uploads: 120000, downloads: 68000 },
            { name: "Feb", uploads: 135000, downloads: 72000 },
            { name: "Mar", uploads: 128000, downloads: 81000 },
            { name: "Apr", uploads: 142000, downloads: 93000 },
            { name: "May", uploads: 155000, downloads: 104000 },
            { name: "Jun", uploads: 160200, downloads: 118400 },
        ],
        faceSearchChart: [
            { name: "Jan", volume: 38000 },
            { name: "Feb", volume: 42000 },
            { name: "Mar", volume: 46000 },
            { name: "Apr", volume: 51000 },
            { name: "May", volume: 58000 },
            { name: "Jun", volume: 59820 },
        ],
        guestRegistrationChart: [
            { name: "Jan", registration: 8400 },
            { name: "Feb", registration: 9800 },
            { name: "Mar", registration: 11200 },
            { name: "Apr", registration: 13400 },
            { name: "May", registration: 14900 },
            { name: "Jun", registration: 16842 },
        ],
        featureUsage: [
            { name: "AI Face Search", value: 294820, color: "#6366f1" },
            { name: "Manual Browse", value: 182400, color: "#a855f7" },
            { name: "Photo Downloads", value: 240800, color: "#0ea5e9" },
        ],
    },
    "1year": {
        stats: {
            studios: { value: "520", change: "+48.2%", positive: true },
            events: { value: "19,840", change: "+64.1%", positive: true },
            searches: { value: "720,480", change: "+88.5%", positive: true },
            uploads: { value: "2.1M", change: "+74.2%", positive: true },
        },
        studiosEventsChart: [
            { name: "Jul 25", studios: 280, events: 11200 },
            { name: "Sep 25", studios: 310, events: 12900 },
            { name: "Nov 25", studios: 345, events: 14200 },
            { name: "Jan 26", studios: 390, events: 16100 },
            { name: "Mar 26", studios: 450, events: 17800 },
            { name: "Jun 26", studios: 520, events: 19840 },
        ],
        uploadsDownloadsChart: [
            { name: "Jul-Sep", uploads: 420000, downloads: 220000 },
            { name: "Oct-Dec", uploads: 490000, downloads: 280000 },
            { name: "Jan-Mar", uploads: 560000, downloads: 340000 },
            { name: "Apr-Jun", uploads: 630000, downloads: 410000 },
        ],
        faceSearchChart: [
            { name: "Jul-Sep", volume: 148000 },
            { name: "Oct-Dec", volume: 172000 },
            { name: "Jan-Mar", volume: 194000 },
            { name: "Apr-Jun", volume: 206480 },
        ],
        guestRegistrationChart: [
            { name: "Jul-Sep", registration: 24000 },
            { name: "Oct-Dec", registration: 29000 },
            { name: "Jan-Mar", registration: 36000 },
            { name: "Apr-Jun", registration: 42800 },
        ],
        featureUsage: [
            { name: "AI Face Search", value: 720480, color: "#6366f1" },
            { name: "Manual Browse", value: 432100, color: "#a855f7" },
            { name: "Photo Downloads", value: 589400, color: "#0ea5e9" },
        ],
    },
};

const REGION_MAP_DATA = {
    na: {
        id: "na",
        name: "North America",
        studios: 184,
        photos: "1.2M",
        growth: "+24.5%",
        bandwidth: "18.4 TB",
        details: "High concentration of premium studios. Major uploads originating from NY, CA, and Toronto.",
    },
    eu: {
        id: "eu",
        name: "Europe Hub",
        studios: 142,
        photos: "840K",
        growth: "+18.2%",
        bandwidth: "12.8 TB",
        details: "Strong presence in UK, France, and Germany. Increased adoption of Enterprise contracts.",
    },
    ap: {
        id: "ap",
        name: "Asia-Pacific Region",
        studios: 124,
        photos: "720K",
        growth: "+32.1%",
        bandwidth: "10.2 TB",
        details: "Fastest growing region. High demand for AI face searches during wedding festivals.",
    },
    sa: {
        id: "sa",
        name: "South America",
        studios: 48,
        photos: "240K",
        growth: "+14.8%",
        bandwidth: "3.4 TB",
        details: "Emerging market. Steady studio onboardings in Brazil and Argentina.",
    },
    af: {
        id: "af",
        name: "Africa Region",
        studios: 22,
        photos: "110K",
        growth: "+9.2%",
        bandwidth: "1.8 TB",
        details: "Growing hub. Core active studios centered in South Africa and Nigeria.",
    },
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl shadow-xl select-none">
                <p className="text-xs font-bold text-slate-400 mb-1">{label}</p>
                {payload.map((item, idx) => (
                    <p key={idx} className="text-xs font-bold" style={{ color: item.color || item.fill }}>
                        {item.name}: <span className="text-white font-extrabold">{item.value.toLocaleString()}</span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const AdminAnalytics = () => {
    const [timeframe, setTimeframe] = useState("30days");
    const [selectedRegionId, setSelectedRegionId] = useState("na");
    const data = useMemo(() => TIMEFRAME_DATA[timeframe], [timeframe]);
    const activeRegion = useMemo(() => REGION_MAP_DATA[selectedRegionId], [selectedRegionId]);

    return (
        <div className="p-8 mx-auto space-y-8 animate-fadeIn select-none">
            {/* Page Header with Timeframe selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900">Platform Analytics</h2>
                    <p className="text-sm text-slate-500 mt-1">Monitor overall platform usage, system metrics, and growth trends</p>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-max">
                    {[
                        { id: "30days", name: "30 Days" },
                        { id: "6months", name: "6 Months" },
                        { id: "1year", name: "1 Year" },
                    ].map((tf) => (
                        <button
                            key={tf.id}
                            onClick={() => setTimeframe(tf.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${timeframe === tf.id
                                ? "bg-white text-indigo-600 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                                }`}
                        >
                            {tf.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Dynamic KPI Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard
                    title="Active Studios"
                    value={data.stats.studios.value}
                    subtitle="registered accounts"
                    change={data.stats.studios.change}
                    positive={data.stats.studios.positive}
                    icon={<Building2 size={24} className="text-indigo-600" />}
                />
                <StatsCard
                    title="Total Events"
                    value={data.stats.events.value}
                    subtitle="galleries created"
                    change={data.stats.events.change}
                    positive={data.stats.events.positive}
                    icon={<CalendarDays size={24} className="text-emerald-600" />}
                />
                <StatsCard
                    title="Photos Indexed"
                    value={data.stats.uploads.value}
                    subtitle="S3 stored files"
                    change={data.stats.uploads.change}
                    positive={data.stats.uploads.positive}
                    icon={<ImageIcon size={24} className="text-blue-600" />}
                />
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart 1: Active Studios & Events Over Time */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-extrabold text-slate-900 text-sm">Active Studios & Event Creation</h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">Correlation between onboarded studios and client events hosted</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-bold">
                            <span className="flex items-center gap-1.5 text-indigo-600">
                                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                                Studios
                            </span>
                            <span className="flex items-center gap-1.5 text-emerald-500">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                Events
                            </span>
                        </div>
                    </div>

                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.studiosEventsChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="studiosColor" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="eventsColor" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area name="Studios" type="monotone" dataKey="studios" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#studiosColor)" />
                                <Area name="Events" type="monotone" dataKey="events" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#eventsColor)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            <div className="w-full">
                {/* Chart 3: Photos Uploaded vs Downloaded */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-extrabold text-slate-900 text-sm">Media Traffic Volume</h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">Ratio of newly uploaded high-res photos against guest file downloads</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-bold">
                            <span className="flex items-center gap-1.5 text-indigo-600">
                                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600" />
                                Uploads
                            </span>
                            <span className="flex items-center gap-1.5 text-sky-500">
                                <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
                                Downloads
                            </span>
                        </div>
                    </div>

                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.uploadsDownloadsChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar name="Uploads" dataKey="uploads" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={32} />
                                <Bar name="Downloads" dataKey="downloads" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Interactive Map: Geographic Studio Distribution */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 xl:grid-cols-3">
                {/* Interactive SVG World Map vector representation */}
                <div className="xl:col-span-2 p-6 border-b xl:border-b-0 xl:border-r border-slate-200 space-y-4 bg-slate-50/50">
                    <div>
                        <h3 className="font-extrabold text-slate-900 text-sm">Geographic Studio Distribution</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">Click region hotspots on the grid to inspect regional studio performance</p>
                    </div>

                    {/* SVG Map Container */}
                    <div className="relative w-full h-80 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden">
                        {/* Futuristic Tech Grid background */}
                        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />

                        <svg viewBox="0 0 800 400" className="w-full h-full relative z-10 select-none">
                            {/* Simplified world map shapes */}
                            <g fill="#1e293b" stroke="#334155" strokeWidth="1.5">
                                {/* North America */}
                                <path d="M 100 80 L 220 80 L 280 180 L 150 200 L 100 80 Z" />
                                {/* South America */}
                                <path d="M 220 220 L 270 230 L 250 360 L 200 290 Z" />
                                {/* Europe */}
                                <path d="M 380 70 L 460 70 L 490 140 L 370 140 Z" />
                                {/* Africa */}
                                <path d="M 380 160 L 480 160 L 460 280 L 390 280 Z" />
                                {/* Asia */}
                                <path d="M 480 70 L 680 90 L 720 220 L 520 220 Z" />
                                {/* Australia */}
                                <path d="M 640 260 L 720 270 L 700 340 L 620 320 Z" />
                            </g>

                            {/* Grid map connections */}
                            <path d="M 200 130 Q 330 80 420 100 Q 520 80 600 130" fill="none" stroke="#4f46e5" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                            <path d="M 220 280 Q 300 200 430 200" fill="none" stroke="#6366f1" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />

                            {/* Pulsing Regional Hotspots */}
                            {[
                                { id: "na", name: "North America", x: 180, y: 130 },
                                { id: "eu", name: "Europe Hub", x: 420, y: 100 },
                                { id: "ap", name: "Asia-Pacific Region", x: 600, y: 130 },
                                { id: "sa", name: "South America", x: 230, y: 280 },
                                { id: "af", name: "Africa Region", x: 430, y: 220 },
                            ].map((pt) => {
                                const isSelected = selectedRegionId === pt.id;
                                return (
                                    <g
                                        key={pt.id}
                                        className="cursor-pointer"
                                        onClick={() => setSelectedRegionId(pt.id)}
                                    >
                                        {/* Ripple circle */}
                                        <circle
                                            cx={pt.x}
                                            cy={pt.y}
                                            r={isSelected ? 16 : 10}
                                            fill={isSelected ? "#6366f1" : "#4f46e5"}
                                            opacity="0.3"
                                            className="animate-ping"
                                        />
                                        {/* Core pin point */}
                                        <circle
                                            cx={pt.x}
                                            cy={pt.y}
                                            r="6"
                                            fill={isSelected ? "#818cf8" : "#4f46e5"}
                                            stroke="#ffffff"
                                            strokeWidth="1.5"
                                        />
                                        {/* Tooltip labels */}
                                        <text
                                            x={pt.x}
                                            y={pt.y - 12}
                                            textAnchor="middle"
                                            fill="#94a3b8"
                                            fontSize="9"
                                            fontWeight="bold"
                                            className="pointer-events-none select-none bg-slate-900"
                                        >
                                            {pt.name}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>

                        {/* Float indicator map card */}
                        <div className="absolute bottom-4 left-4 bg-slate-900/90 border border-slate-800 backdrop-blur-md px-3 py-2 rounded-xl text-[10px] text-slate-400 font-semibold space-y-0.5 z-20">
                            <span className="text-white block font-bold">Node System: Global Cluster</span>
                            <span>S3 Multi-Region Replication Active</span>
                        </div>
                    </div>
                </div>

                {/* Map region Details sidebar */}
                <div className="p-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                <Globe className="text-indigo-600 w-4 h-4" />
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Region Auditing</span>
                                <h4 className="font-extrabold text-slate-900 text-sm">{activeRegion.name}</h4>
                            </div>
                        </div>

                        <p className="text-xs text-slate-500 font-medium leading-relaxed bg-slate-50 p-4 border border-slate-150 rounded-xl">
                            {activeRegion.details}
                        </p>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5">
                                <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                    <Building2 size={13} className="text-slate-400" />
                                    Active Studios
                                </span>
                                <span className="font-bold text-slate-800">{activeRegion.studios}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5">
                                <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                    <ImageIcon size={13} className="text-slate-400" />
                                    Photos Uploaded
                                </span>
                                <span className="font-bold text-slate-800">{activeRegion.photos}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5">
                                <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                    <TrendingUp size={13} className="text-emerald-500" />
                                    MoM Growth Trend
                                </span>
                                <span className="font-extrabold text-emerald-600">{activeRegion.growth}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                    <Download size={13} className="text-slate-400" />
                                    Transfer Bandwidth
                                </span>
                                <span className="font-bold text-slate-800">{activeRegion.bandwidth}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-indigo-50 border border-indigo-100/50 rounded-xl flex items-start gap-2.5">
                        <MapPin className="text-indigo-600 w-5 h-5 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                            <span className="text-xs font-bold text-indigo-900 block">Regional DNS Routing</span>
                            <p className="text-[10px] text-indigo-700/80 font-medium leading-normal">
                                Clients are routed dynamically to S3 edge buckets located in closest geographical proximities.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
