import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import planServices from "../../redux/services/adminServices/planServices";
import {
    HardDrive, CheckCircle2, ArrowUpRight, Search,
    Filter, Database, Server,
} from "lucide-react";
import {
    PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import storageService from "../../redux/services/adminServices/storageService";

const formatBytes = (bytes, decimals = 1) => {
    if (bytes === 0) return "0 Bytes";
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

const Storage = () => {
    const [search, setSearch] = useState("");
    const [planFilter, setPlanFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [toastMessage, setToastMessage] = useState("");
    const [overview, setOverview] = useState(null);
    const [loadingOverview, setLoadingOverview] = useState(true);
    const [allStudios, setAllStudios] = useState([]);
    const [loadingStudios, setLoadingStudios] = useState(true);
    const [plans, setPlans] = useState([]);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await planServices.getAllPlans();
                const plansList = res?.data || res || [];
                setPlans(plansList);
            } catch (err) {
                console.error("Failed to fetch plans", err);
            }
        };
        fetchPlans();
    }, []);

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                setLoadingOverview(true);

                const response = await storageService.getStorageOverview();
                if (response?.data) {
                    setOverview(response.data);
                } else {
                    setOverview(response);
                }
            } catch (error) {
                setToastMessage("Failed to load storage overview");
            } finally {
                setLoadingOverview(false);
            }
        };
        fetchOverview();
    }, []);

    const fetchStudios = async () => {
        setLoadingStudios(true);
        try {
            const params = {
                page: 1,
                limit: 1000,
                search: search || undefined
            };
            const res = await storageService.getStudioStorage(params);
            const list = res?.data?.perStudioAllocations || res?.perStudioAllocations || [];
            setAllStudios(list);
        } catch (err) {
            console.error("Failed to fetch studio storage allocations", err);
            setToastMessage(err.response?.data?.message || "Failed to load studio storage");
        } finally {
            setLoadingStudios(false);
        }
    };

    useEffect(() => {
        fetchStudios();
        setCurrentPage(1);
    }, [search]);

    const filteredStudios = useMemo(() => {
        return allStudios.filter((item) => {
            const matchesPlan = planFilter === "All" || item.subscriptionPlan === planFilter;
            return matchesPlan;
        });
    }, [allStudios, planFilter]);

    const paginatedStudios = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredStudios.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredStudios, currentPage]);

    const totalPages = Math.max(1, Math.ceil(filteredStudios.length / itemsPerPage));
    const usedBytes = overview?.totalStorageUsedBytes || 0;
    const provisionedBytes = overview?.totalProvisionedBytes || 0;
    const storageAccounts = overview?.storageAccounts || 0;

    const avgExpansionSpeed =
        overview?.avgExpansionSpeedBytes || 0;

    const usedPercent =
        provisionedBytes > 0
            ? ((usedBytes / provisionedBytes) * 100).toFixed(1)
            : 100;

    const availablePercent =
        provisionedBytes > 0
            ? (100 - Number(usedPercent)).toFixed(1)
            : 0;

    const pieData = [
        {
            name: "Used",
            value: Number(usedPercent),
            color: "#6366f1",
        },
        {
            name: "Available",
            value: Number(availablePercent),
            color: "#e2e8f0",
        },
    ];

    const rawChartData = overview?.growthChart || [];
    const maxBytes = Math.max(...rawChartData.map(item => item.usedBytes || 0), 0);

    let divisor = 1024 * 1024;
    let unitLabel = "MB";
    if (maxBytes >= 1024 * 1024 * 1024 * 1024) {
        divisor = 1024 * 1024 * 1024 * 1024;
        unitLabel = "TB";
    } else if (maxBytes >= 1024 * 1024 * 1024) {
        divisor = 1024 * 1024 * 1024;
        unitLabel = "GB";
    }

    let chartData;
    if (rawChartData.length === 1) {
        const singleItem = rawChartData[0];
        const allMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthIndex = allMonths.indexOf(singleItem.month);

        if (monthIndex !== -1) {
            const padded = [];
            for (let i = 5; i > 0; i--) {
                const prevIndex = (monthIndex - i + 12) % 12;
                padded.push({
                    month: allMonths[prevIndex],
                    usedBytes: 0,
                    used: 0
                });
            }
            chartData = [
                ...padded,
                {
                    month: singleItem.month,
                    usedBytes: singleItem.usedBytes || 0,
                    used: (singleItem.usedBytes || 0) / divisor
                }
            ];
        } else {
            chartData = [{
                month: singleItem.month,
                usedBytes: singleItem.usedBytes || 0,
                used: (singleItem.usedBytes || 0) / divisor
            }];
        }
    } else {
        chartData = rawChartData.map((item) => ({
            month: item.month,
            usedBytes: item.usedBytes,
            used: item.usedBytes / divisor
        }));
    }

    const columns = [
        {
            header: "Studio Name",
            accessor: "studioName",
            cellClassName: "font-semibold text-slate-900",
            render: (row) => (
                <div>
                    <Link
                        to={`/admin/studios/${row.studioId}`}
                        className="font-bold text-slate-900 hover:text-indigo-600 transition block cursor-pointer"
                    >
                        {row.studioName}
                    </Link>
                    <span className="text-xs text-slate-400">Events: {row.eventsCount || 0} • Photos: {row.photosCount || 0}</span>
                </div>
            ),
        },
        {
            header: "Subscription Plan",
            accessor: "subscriptionPlan",
            render: (row) => {
                const colors = {
                    Enterprise: "bg-purple-100 text-purple-700 border-purple-200",
                    Premium: "bg-indigo-100 text-indigo-700 border-indigo-200",
                    Pro: "bg-blue-100 text-blue-700 border-blue-200",
                    Basic: "bg-sky-100 text-sky-700 border-sky-200",
                };
                const planName = row.subscriptionPlan || "None";
                return (
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colors[planName] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                        {planName}
                    </span>
                );
            },
        },
        {
            header: "Storage Used",
            accessor: "storageUsedBytes",
            cellClassName: "font-bold text-slate-800",
            render: (row) => (
                <div>
                    <span className="font-bold">{formatBytes(row.storageUsedBytes)}</span>
                    <span className="text-xs text-slate-400 block">Limit: {row.storageLimitStr || "N/A"}</span>
                </div>
            ),
        },
        {
            header: "% of Quota Limit",
            accessor: "percentageUsed",
            render: (row) => {
                const percent = row.percentageUsed || 0;
                let barColor = "bg-indigo-600";
                let textColor = "text-indigo-600";
                if (percent >= 100) {
                    barColor = "bg-red-500";
                    textColor = "text-red-600";
                } else if (percent >= 80) {
                    barColor = "bg-amber-500";
                    textColor = "text-amber-600";
                }
                return (
                    <div className="space-y-1 w-44">
                        <div className="flex justify-between text-xs font-bold">
                            <span className={textColor}>{percent.toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                style={{ width: `${Math.min(100, percent)}%` }}
                            ></div>
                        </div>
                    </div>
                );
            },
        },
    ];

    return (
        <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">
            {toastMessage && (
                <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 transition duration-300 z-50 animate-bounce">
                    <CheckCircle2 className="text-emerald-400" size={20} />
                    <span className="text-sm font-semibold">{toastMessage}</span>
                </div>
            )}

            <div>
                <h2 className="text-3xl font-extrabold text-slate-900">Storage Management</h2>
                <p className="text-sm text-slate-500 mt-1">Monitor and manage platform-wide storage capacity, limits, and retention policies</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-bl-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
                    <div>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Storage Used</p>
                                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                                    {loadingOverview ? (
                                        <div className="w-24 h-8 bg-slate-100 rounded animate-pulse"></div>
                                    ) : (
                                        formatBytes(usedBytes)
                                    )}
                                </h2>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                                <HardDrive className="text-indigo-600 w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-bl-3xl group-hover:bg-purple-500/10 transition-all pointer-events-none" />
                    <div>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Storage Accounts</p>
                                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                                    {loadingOverview ? (
                                        <div className="w-24 h-8 bg-slate-100 rounded animate-pulse"></div>
                                    ) : (
                                        `${storageAccounts} Studios`
                                    )}
                                </h2>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                                <Database className="text-purple-600 w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Total Pool Allocation</h2>
                        <p className="text-xs text-slate-500 mt-1">Used vs Provisioned storage pool</p>

                        <div className="h-48 w-full relative flex items-center justify-center mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        innerRadius={55}
                                        outerRadius={75}
                                        paddingAngle={3}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute flex flex-col items-center">
                                <span className="text-2xl font-black text-slate-900">{usedPercent}%</span>
                                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Used Capacity</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 mt-4 pt-3 border-t border-slate-50">
                        <div className="flex justify-between text-xs font-semibold">
                            <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span>
                                <span className="text-slate-600">Used Storage</span>
                            </div>
                            <span className="text-slate-900">{formatBytes(usedBytes)}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col lg:col-span-2">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Storage Usage Growth</h2>
                            <p className="text-xs text-slate-500 mt-1">Incremental storage pool usage in {unitLabel}</p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block animate-pulse"></span>
                            <span className="text-xs font-semibold text-slate-600">Active Pool Trend</span>
                        </div>
                    </div>

                    <div className="h-60 w-full">
                        {loadingOverview ? (
                            <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : chartData.length === 0 ? (
                            <div className="h-full w-full flex items-center justify-center text-slate-400 text-sm">
                                No growth data available
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 15, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorStorageGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="month"
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) => `${val.toFixed(1)} ${unitLabel}`}
                                        tick={{
                                            fill: "#64748b",
                                            fontSize: 11,
                                            fontWeight: 500
                                        }}
                                        dx={-5}
                                        domain={[0, "auto"]}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                return (
                                                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl text-white text-xs">
                                                        <p className="font-semibold text-slate-400">{payload[0].payload.month}</p>
                                                        <p className="font-bold text-indigo-400 mt-1">Usage: {formatBytes(payload[0].payload.usedBytes)}</p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="used"
                                        stroke="#6366f1"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorStorageGradient)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Per-Studio Allocations</h2>
                            <p className="text-xs text-slate-500 mt-1">Audit detailed storage pool shares per studio subscription</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-3">
                            <div className="relative w-full sm:w-64">
                                <input
                                    type="text"
                                    placeholder="Search studio..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                                />
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>

                            <div className="relative w-full sm:w-44">
                                <select
                                    value={planFilter}
                                    onChange={(e) => {
                                        setPlanFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-8 py-2.5 text-sm font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                                >
                                    <option value="All">All Plans</option>
                                    {plans.map((plan) => (
                                        <option key={plan._id || plan.planName} value={plan.planName}>
                                            {plan.planName}
                                        </option>
                                    ))}
                                </select>
                                <Filter
                                    size={16}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>

                {loadingStudios ? (
                    <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={paginatedStudios}
                        emptyStateMessage={
                            <div className="py-12 text-center flex flex-col items-center justify-center">
                                <span className="p-3 rounded-full bg-slate-100 text-slate-400 mb-3">
                                    <Search size={24} />
                                </span>
                                <p className="font-semibold text-slate-900">No studios found</p>
                            </div>
                        }
                    />
                )}

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => setCurrentPage(page)}
                    itemName="studios"
                    currentCount={paginatedStudios.length}
                    totalCount={filteredStudios.length}
                />
            </div>
        </div>
    );
};

export default Storage;