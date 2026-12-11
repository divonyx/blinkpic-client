import { useState, useEffect } from 'react';
import DataTable from '../../ui/DataTable';
import Pagination from '../../ui/Pagination';
import { Loader2 } from 'lucide-react';
import analyticsServices from '../../redux/services/studioServices/analyticsServices';

const statusBadgeClass = (status) => {
    const normalized = (status || "").toUpperCase();
    if (normalized === "LIVE") return "bg-emerald-50 text-emerald-600 border border-emerald-100/50";
    if (normalized === "PENDING") return "bg-amber-50 text-amber-600 border border-amber-100/50";
    if (normalized === "COMPLETED") return "bg-purple-50 text-purple-600 border border-purple-100/50";
    return "bg-slate-50 text-slate-600 border border-slate-100/50";
};

const formatStatusLabel = (status) => {
    if (!status) return "—";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const parseMatchRate = (matchRate) => {
    const num = parseFloat(matchRate);
    return Number.isNaN(num) ? 0 : num;
};

const Events = () => {
    const [eventsData, setEventsData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pageSize = 10;

    useEffect(() => {
        const loadEvents = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await analyticsServices.getEventsAnalytics({
                    page: currentPage,
                    limit: pageSize,
                });
                if (res?.success) {
                    setEventsData(res.data.eventComparisons || []);
                    setTotalPages(res.data.pagination?.pages || 1);
                    setTotalCount(res.data.pagination?.total || 0);
                }
            } catch (err) {
                console.error("Failed to load event analytics", err);
                setError("Unable to load event performance data.");
            } finally {
                setLoading(false);
            }
        };
        loadEvents();
    }, [currentPage]);

    const columns = [
        {
            header: "Event Name",
            accessor: "eventName",
            render: (row) => (
                <span className="font-bold text-slate-800 hover:text-rose-500 transition-colors cursor-pointer">
                    {row.eventName}
                </span>
            )
        },
        {
            header: "Category",
            accessor: "category",
            render: (row) => (
                <span className="px-2.5 py-1 bg-rose-50/70 border border-rose-100/30 text-rose-600 rounded-lg font-bold text-[10px] uppercase tracking-wider">
                    {row.category}
                </span>
            )
        },
        {
            header: "Photo",
            accessor: "photoCount",
            align: "right",
            render: (row) => Number(row.photoCount ?? 0).toLocaleString()
        },
        {
            header: "Face Searches",
            accessor: "faceSearches",
            align: "right",
            render: (row) => Number(row.faceSearches ?? 0).toLocaleString()
        },
        {
            header: "Match Rate",
            accessor: "matchRate",
            align: "right",
            render: (row) => {
                const pct = parseMatchRate(row.matchRate);
                return (
                    <span className={`font-bold ${pct >= 95 ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {row.matchRate}
                    </span>
                );
            }
        },
        {
            header: "Storage",
            accessor: "storage",
            align: "right",
            render: (row) => row.storage || "0 MB"
        },
        {
            header: "Status",
            accessor: "status",
            align: "right",
            render: (row) => (
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${statusBadgeClass(row.status)}`}>
                    {formatStatusLabel(row.status)}
                </span>
            )
        }
    ];

    return (
        <div>
            <div className="bg-white p-4 md:p-6 rounded-3xl border border-rose-100/20 shadow-sm animate-fade-in-up">
                <div className="mb-6">
                    <h3 className="text-base font-extrabold text-slate-800">Event Performance Comparisons</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Comprehensive audit log of individual photo galleries delivered to clients.</p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl p-4 text-xs font-semibold">
                        {error}
                    </div>
                ) : eventsData.length === 0 ? (
                    <div className="text-center py-16 text-sm text-slate-400 font-medium">
                        No events to compare yet.
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-rose-100/20 shadow-sm overflow-hidden">
                        <DataTable
                            columns={columns}
                            data={eventsData}
                            variant="rose"
                        />
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages || 1}
                            onPageChange={setCurrentPage}
                            itemName="events"
                            currentCount={eventsData.length}
                            totalCount={totalCount}
                            variant="rose"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Events;