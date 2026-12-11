import { useState, useMemo, useEffect } from "react";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import revenueService from "../../redux/services/adminServices/revenueService";
import {
    DollarSign, TrendingUp, Download, Search,
    Filter, CheckCircle2, Clock, XCircle, CreditCard,
} from "lucide-react";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl">
                <p className="text-xs text-slate-400 font-semibold mb-1">{label}</p>
                <div className="space-y-1">
                    <p className="text-sm font-bold text-indigo-400">
                        Revenue: ${payload[0].value.toLocaleString()}
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

const colorMap = {
    Enterprise: "#a855f7",
    Premium: "#6366f1",
    Pro: "#3b82f6",
    Basic: "#0ea5e9"
};

const Revenue = () => {
    const [timeframe, setTimeframe] = useState("30days");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [transactions, setTransactions] = useState([]);
    const [loadingTransactions, setLoadingTransactions] = useState(true);
    const [csvExporting, setCsvExporting] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [overview, setOverview] = useState(null);
    const [loadingOverview, setLoadingOverview] = useState(true);

    useEffect(() => {
        const fetchRevenueData = async () => {
            setLoadingOverview(true);
            try {
                const res = await revenueService.getRevenueOverview({ timeframe });
                const data = res?.data || res || {};
                setOverview(data);
            } catch (err) {
                console.error("Failed to fetch revenue overview", err);
            } finally {
                setLoadingOverview(false);
            }
        };
        fetchRevenueData();
    }, [timeframe]);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setLoadingTransactions(true);

                const res = await revenueService.getRevenueTransactions();
                const rawTransactions =
                    res?.data?.transactions ||
                    res?.transactions ||
                    (Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []));

                const apiTransactions = rawTransactions.map((item) => ({
                    id: item.transactionId || "",
                    studio: item.studioName || "",
                    plan: item.planTier || "",
                    amount: item.amount || 0,
                    status: item.status || "",
                    date: item.date
                        ? new Date(item.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                        })
                        : "N/A",
                }));

                setTransactions(apiTransactions);
            } catch (error) {
                console.error("Failed to fetch transactions", error);
            } finally {
                setLoadingTransactions(false);
            }
        };
        fetchTransactions();
    }, []);

    const totalRevenue = overview?.totalRevenue || 0;
    const totalRevGrowth = parseFloat(overview?.totalRevGrowth || 0);
    const mrr = overview?.mrr || 0;
    const mrrGrowth = parseFloat(overview?.mrrGrowth || 0);
    const arpu = parseFloat(overview?.arpu || 0);
    const arpuGrowth = parseFloat(overview?.arpuGrowth || 0);
    const activeSubs = overview?.activeSubscriptions || 0;
    const activeSubsGrowth = parseFloat(overview?.activeSubscriptionsGrowth || 0);

    const getGrowthStr = (val) => {
        return `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;
    };

    const chartData = overview?.growthTrend?.map(item => ({
        date: item.date,
        revenue: item.amount
    })) || [];

    const tierData = useMemo(() => {
        return overview?.tierShare?.map(item => ({
            name: item.planName,
            value: item.totalRevenue,
            count: item.count,
            percentage: item.percentage,
            color: colorMap[item.planName] || "#64748b"
        })) || [];
    }, [overview]);

    const totalTierRevenue = useMemo(() => {
        return tierData.reduce((sum, item) => sum + item.value, 0);
    }, [tierData]);

    const handleExportCSV = () => {
        setCsvExporting(true);
        setTimeout(() => {
            setCsvExporting(false);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);

            const headers = "Transaction ID,Studio,Plan,Amount,Status,Date\n";
            const rows = transactions.map(
                t => `${t.id},"${t.studio}",${t.plan},${t.amount},${t.status},"${t.date}"`
            ).join("\n");
            const blob = new Blob([headers + rows], { type: "text/csv" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.setAttribute("href", url);
            a.setAttribute("download", `BlinkPic_Revenue_Transactions_${timeframe}.csv`);
            a.click();
        }, 800);
    };

    // Filter transactions
    const filteredTransactions = useMemo(() => {
        return transactions.filter((tx) => {
            const matchesSearch =
                (tx.studio || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                (tx.id || "").toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === "All" || tx.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [transactions, searchQuery, statusFilter]);

    // Paginated transactions
    const paginatedTransactions = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredTransactions.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredTransactions, currentPage]);

    const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / itemsPerPage));

    // Reset page when filter/search changes
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleStatusChange = (e) => {
        setStatusFilter(e.target.value);
        setCurrentPage(1);
    };

    // Columns definition for DataTable
    const columns = [
        {
            header: "Transaction ID",
            accessor: "id",
            cellClassName: "font-mono font-medium text-slate-600",
        },
        {
            header: "Studio",
            accessor: "studio",
            cellClassName: "font-semibold text-slate-900",
        },
        {
            header: "Plan Tier",
            accessor: "plan",
            render: (row) => {
                const colors = {
                    Enterprise: "bg-purple-100 text-purple-700 border-purple-200",
                    Premium: "bg-indigo-100 text-indigo-700 border-indigo-200",
                    Pro: "bg-blue-100 text-blue-700 border-blue-200",
                    Basic: "bg-sky-100 text-sky-700 border-sky-200",
                };
                return (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${colors[row.plan] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                        {row.plan}
                    </span>
                );
            },
        },
        {
            header: "Amount",
            accessor: "amount",
            cellClassName: "font-bold text-slate-900",
            render: (row) => `$${row.amount.toLocaleString()}`,
        },
        {
            header: "Status",
            accessor: "status",
            render: (row) => {
                if (row.status === "Success") {
                    return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={12} className="text-emerald-500" />
                            Success
                        </span>
                    );
                } else if (row.status === "Pending") {
                    return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock size={12} className="text-amber-500" />
                            Pending
                        </span>
                    );
                } else {
                    return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle size={12} className="text-rose-500" />
                            Failed
                        </span>
                    );
                }
            },
        },
        {
            header: "Date",
            accessor: "date",
            cellClassName: "text-slate-500 text-sm",
        },
    ];

    return (
        <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">
            {showToast && (
                <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 transition duration-300 z-50 animate-bounce">
                    <CheckCircle2 className="text-emerald-400" size={20} />
                    <span className="text-sm font-semibold">Transactions CSV exported successfully!</span>
                </div>
            )}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900">Revenue & Billing</h2>
                    <p className="text-sm text-slate-500 mt-1">Monitor sales charts, subscription levels, and transactional statuses</p>
                </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-3xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
                    <div>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue</p>
                                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                                    {loadingOverview ? "Loading..." : `$${totalRevenue.toLocaleString()}`}
                                </h2>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                                <DollarSign className="text-emerald-600 w-5 h-5" />
                            </div>
                        </div>

                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-bl-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
                    <div>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Recurring Revenue</p>
                                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                                    {loadingOverview ? "Loading..." : `$${mrr.toLocaleString()}`}
                                </h2>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                                <TrendingUp className="text-indigo-600 w-5 h-5" />
                            </div>
                        </div>

                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-bl-3xl group-hover:bg-blue-500/10 transition-all pointer-events-none" />
                    <div>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Subscriptions</p>
                                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                                    {loadingOverview ? "Loading..." : activeSubs}
                                </h2>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                                <CreditCard className="text-blue-600 w-5 h-5" />
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Visual Analytics & Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col lg:col-span-2">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Revenue Growth Trend</h2>
                            <p className="text-xs text-slate-500 mt-1">Cumulative sales figures in USD</p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span>
                            <span className="text-xs font-semibold text-slate-600">Revenue</span>
                        </div>
                    </div>

                    <div className="h-72 w-full">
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
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="date"
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) => `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                                        tick={{ fill: "#64748b", fontSize: 11, fontWeight: 500 }}
                                        dx={-10}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#6366f1"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorRevenueGradient)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Breakdown Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Subscription Tier Share</h2>
                        <p className="text-xs text-slate-500 mt-1">Plan breakdown in revenue</p>

                        <div className="h-44 w-full relative flex items-center justify-center mt-3">
                            {loadingOverview ? (
                                <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                                    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : tierData.length === 0 ? (
                                <div className="h-full w-full flex items-center justify-center text-slate-400 text-sm">
                                    No tier data
                                </div>
                            ) : (
                                <>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={tierData}
                                                innerRadius={50}
                                                outerRadius={70}
                                                paddingAngle={3}
                                                dataKey="value"
                                            >
                                                {tierData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute flex flex-col items-center">
                                        <span className="text-xl font-black text-slate-900">
                                            ${totalTierRevenue.toLocaleString()}
                                        </span>
                                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                            Total Share
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* List Progress bars */}
                    <div className="space-y-3.5 mt-2">
                        {loadingOverview ? (
                            <div className="text-slate-400 text-xs text-center py-4">Loading tier details...</div>
                        ) : tierData.length === 0 ? (
                            <div className="text-slate-400 text-xs text-center py-4">No tiers found</div>
                        ) : (
                            tierData.map((tier) => {
                                const percentage = totalTierRevenue ? ((tier.value / totalTierRevenue) * 100).toFixed(0) : "0";
                                return (
                                    <div key={tier.name} className="space-y-1">
                                        <div className="flex justify-between text-xs font-semibold">
                                            <div className="flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tier.color }}></span>
                                                <span className="text-slate-700">{tier.name}</span>
                                                <span className="text-[10px] text-slate-400 font-bold">({tier.count})</span>
                                            </div>
                                            <span className="text-slate-900">{percentage}%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all duration-500"
                                                style={{ width: `${percentage}%`, backgroundColor: tier.color }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            {/* Transactions Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Transaction History</h2>
                            <p className="text-xs text-slate-500 mt-1">Audit log of billing actions and client invoices</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-3">
                            <div className="relative w-full sm:w-64">
                                <input
                                    type="text"
                                    placeholder="Search studio or transaction..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                                />
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>

                            <div className="relative w-full sm:w-44">
                                <select
                                    value={statusFilter}
                                    onChange={handleStatusChange}
                                    className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-8 py-2.5 text-sm font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                                >
                                    <option value="All">All Statuses</option>
                                    <option value="Success">Success</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Failed">Failed</option>
                                </select>
                                <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            </div>

                            <button
                                onClick={handleExportCSV}
                                disabled={csvExporting}
                                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl transition shadow-sm text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <Download size={16} className={csvExporting ? "animate-bounce" : ""} />
                                {csvExporting ? "Exporting..." : "Export"}
                            </button>
                        </div>
                    </div>
                </div>

                {loadingTransactions ? (
                    <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
                        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={paginatedTransactions}
                        emptyStateMessage={
                            <div className="py-12 text-center flex flex-col items-center justify-center">
                                <span className="p-3 rounded-full bg-slate-100 text-slate-400 mb-3">
                                    <Search size={24} />
                                </span>
                                <p className="font-semibold text-slate-900">
                                    No transactions found
                                </p>
                            </div>
                        }
                    />
                )}

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => setCurrentPage(page)}
                    itemName="transactions"
                    currentCount={paginatedTransactions.length}
                    totalCount={filteredTransactions.length}
                />
            </div>
        </div>
    );
};

export default Revenue;