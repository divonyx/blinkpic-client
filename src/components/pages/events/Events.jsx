import { useState, useMemo, useEffect } from "react";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import eventsServices from "../../redux/services/adminServices/eventsServices";
import studioService from "../../redux/services/adminServices/studioService";
import EventDetails from "./EventDetails";
import {
  CalendarDays, Activity, Image as ImageIcon,
  Eye, Search, Filter, Calendar, X, ShieldAlert,
  FolderOpen, CheckCircle, ChevronDown,
} from "lucide-react";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    activeEvents: 0,
    totalPhotosIndexed: 0
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });
  const [loading, setLoading] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [search, setSearch] = useState("");
  const [studioFilter, setStudioFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [studiosList, setStudiosList] = useState(["All"]);
  const [isStudioDropdownOpen, setIsStudioDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: search || undefined,
        studio: studioFilter !== "All" ? studioFilter : undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };
      const res = await eventsServices.getAllEvents(params);
      setEvents(res.data || []);
      setStats(res.stats || { totalEvents: 0, activeEvents: 0, totalPhotosIndexed: 0 });
      setPagination(res.pagination || { total: 0, page: 1, limit: 10, pages: 1 });
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentPage, search, studioFilter, statusFilter, startDate, endDate]);

  useEffect(() => {
    const fetchStudios = async () => {
      try {
        const res = await studioService.getAllStudios({ limit: 1000 });
        if (res && res.data) {
          const names = res.data.map(s => s.studioName || s.fullName);
          setStudiosList(["All", ...new Set(names)]);
        }
      } catch (err) {
        console.error("Failed to load studios filter list", err);
      }
    };
    fetchStudios();
  }, []);

  const columns = [
    {
      header: "Event",
      accessor: "eventName",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          {row.flagged && (
            <span className="p-1 bg-red-100 text-red-600 rounded" title="Flagged for Compliance Review">
              <ShieldAlert size={14} className="animate-pulse" />
            </span>
          )}
          <div>
            <p className="font-bold text-slate-900 text-sm leading-snug">{row.eventName}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Studio Name",
      accessor: "studioName",
      cellClassName: "font-semibold text-slate-800 text-sm",
      render: (row) => row.studioName || "N/A"
    },
    {
      header: "Studio Owner",
      accessor: "studioOwner",
      cellClassName: "font-semibold text-slate-800 text-sm",
      render: (row) => row.studioOwner || "N/A"
    },
    {
      header: "Event Date",
      accessor: "eventDate",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium">
          <Calendar size={13} className="text-slate-400" />
          {row.eventDate ? new Date(row.eventDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
        </span>
      ),
    },
    {
      header: "Photo Count",
      accessor: "photoCount",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <FolderOpen size={13} className="text-slate-400" />
          {(row.photoCount || 0).toLocaleString()}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => {
        const colors = {
          Live: "bg-green-50 text-green-700 border-green-200",
          Active: "bg-green-50 text-green-700 border-green-200",
          Processing: "bg-amber-50 text-amber-700 border-amber-200",
          Completed: "bg-blue-50 text-blue-700 border-blue-200",
          Archived: "bg-slate-100 text-slate-500 border-slate-200",
        };
        const displayStatus = row.status || "Unknown";
        return (
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${colors[displayStatus] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
            {displayStatus}
          </span>
        );
      },
    },
    {
      header: "Actions",
      accessor: "actions",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => setSelectedEventId(row._id)}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Inspect Event"
          >
            <Eye size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">
      {/* Toast alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
          <CheckCircle className="text-emerald-400" size={20} />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      <div>
        <h2 className="text-3xl font-extrabold text-slate-900">Events</h2>
        <p className="text-sm text-slate-500 mt-1">Manage platform events</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Events */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-bl-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Events</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.totalEvents || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <CalendarDays className="text-indigo-600 w-5 h-5" />
              </div>
            </div>
          </div>

        </div>

        {/* Active Events */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-3xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Events</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stats.activeEvents || 0}</h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <Activity className="text-emerald-600 w-5 h-5" />
              </div>
            </div>
          </div>

        </div>

        {/* Photos Indexed */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-bl-3xl group-hover:bg-purple-500/10 transition-all pointer-events-none" />
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Photos Indexed</p>
                <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">
                  {typeof stats.totalPhotosIndexed === 'number' ? stats.totalPhotosIndexed.toLocaleString() : String(stats.totalPhotosIndexed || 0)}
                </h2>
              </div>
              <div className="h-10 w-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                <ImageIcon className="text-purple-600 w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main List panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Filters Header block */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Event Monitoring</h2>
              <p className="text-xs text-slate-500 mt-1">{pagination.total || 0} event(s) total</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 sm:ml-auto">
              {/* Search bar */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Search name, studio..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>

              {/* Studio Filter */}
              <div className="relative w-full sm:w-44">
                <button
                  type="button"
                  onClick={() => setIsStudioDropdownOpen(!isStudioDropdownOpen)}
                  className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2.5 text-xs font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition text-left"
                >
                  <span className="truncate">
                    {studioFilter === "All" ? "All Studios" : studioFilter}
                  </span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform shrink-0 ml-1 ${isStudioDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />

                {isStudioDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10 cursor-pointer"
                      onClick={() => setIsStudioDropdownOpen(false)}
                    />
                    <div className="absolute right-0 left-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto custom-scrollbar py-1">
                      {studiosList.map((stud) => (
                        <button
                          key={stud}
                          type="button"
                          onClick={() => {
                            setStudioFilter(stud);
                            setCurrentPage(1);
                            setIsStudioDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-colors hover:bg-slate-50 ${studioFilter === stud ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-700"
                            }`}
                        >
                          {stud === "All" ? "All Studios" : stud}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Status Filter */}
              <div className="relative w-full sm:w-44">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-8 py-2.5 text-xs font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Live">Live</option>
                  <option value="Completed">Completed</option>

                </select>
                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={events}
            emptyStateMessage={
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <span className="p-3 rounded-full bg-slate-100 text-slate-400 mb-3 animate-pulse">
                  <CalendarDays size={24} />
                </span>
                <p className="font-semibold text-slate-900">No events found</p>
              </div>
            }
          />
        )}

        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={(page) => setCurrentPage(page)}
          itemName="events"
          currentCount={events.length}
          totalCount={pagination.total}
        />
      </div>

      {selectedEventId && (
        <EventDetails
          eventId={selectedEventId}
          onClose={() => setSelectedEventId(null)}
        />
      )}
    </div>
  );
};

export default Events;