import React, { useState, useEffect } from "react";
import DataTable from "../../ui/DataTable";
import { Search, Plus, Eye, Trash2, Edit2, LayoutGrid, List, Calendar, MapPin, Image as ImageIcon, Users, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../ui/Pagination";
import DeleteConfirmModal from "../../ui/DeleteConfirmModal";
import eventService from "../../redux/services/studioServices/eventService";
import { BASE_URL } from "../../../config/api";

const StudioEvents = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [viewMode, setViewMode] = useState("grid");
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEvents, setTotalEvents] = useState(0);
    const [toast, setToast] = useState("");
    const [toastType, setToastType] = useState("success");

    const showToast = (msg, type = "success") => {
        setToast(msg);
        setToastType(type);
        setTimeout(() => setToast(""), 3000);
    };

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            try {
                const res = await eventService.getAllEvents({
                    page: currentPage,
                    limit: itemsPerPage,
                    search: searchQuery
                });
                if (res.success) {
                    setEvents(res.data);
                    setTotalPages(res.pages || 1);
                    setTotalEvents(res.total || 0);
                }
            } catch (error) {
                showToast(error.response?.data?.message || "Failed to fetch events", "error");
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => {
            fetchEvents();
        }, 300);
        return () => clearTimeout(timer);
    }, [currentPage, searchQuery, itemsPerPage]);

    const handleOpenAddEvent = () => {
        navigate('/events/add');
    };

    const handleOpenEdit = (event) => {
        navigate(`/events/edit/${event._id}`);
    };

    const handleOpenView = (event) => {
        navigate(`/events/${event._id}`);
    };

    const handleOpenDelete = (event) => {
        setSelectedEvent(event);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (selectedEvent) {
            try {
                await eventService.deleteEvent(selectedEvent._id);
                setEvents(events.filter(e => e._id !== selectedEvent._id));
                showToast("Event deleted successfully", "success");
            } catch (error) {
                showToast(error.response?.data?.message || "Failed to delete event", "error");
            }
            setSelectedEvent(null);
        }
        setIsDeleteModalOpen(false);
    };

    const currentEvents = events;

    const columns = [
        {
            header: "Event",
            accessor: "eventName",
            render: (row) => (
                <div>
                    <p className="font-semibold text-slate-900">{row.eventName}</p>
                    <p className="text-xs text-slate-500">{new Date(row.eventDate).toLocaleDateString()}</p>
                </div>
            ),
        },
        {
            header: "Client Name",
            accessor: "clientName"
        },
        {
            header: "Location",
            accessor: "location"
        },
        {
            header: "Photos",
            accessor: "photoCount"
        },
        {
            header: "Status",
            accessor: "status",
            render: (row) => {
                let badgeColor = "bg-slate-100 text-slate-600";
                if (row.status === "Live") badgeColor = "bg-emerald-100 text-emerald-700";
                if (row.status === "Proofing") badgeColor = "bg-amber-100 text-amber-700";
                if (row.status === "Ended") badgeColor = "bg-purple-100 text-purple-700";
                if (row.status === "Draft") badgeColor = "bg-gray-100 text-gray-700";
                return (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeColor}`}>
                        {row.status}
                    </span>
                );
            },
        },
        {
            header: "Actions",
            accessor: "actions",
            render: (row) => (
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => handleOpenView(row)}
                        className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                        title="Open Event"
                    >
                        <Eye className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => handleOpenEdit(row)}
                        className="text-slate-400 hover:text-blue-500 transition-colors cursor-pointer"
                        title="Edit Event"
                    >
                        <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => handleOpenDelete(row)}
                        className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        title="Delete Event"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="md:p-8 p-4">
            <div className="mb-5 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Events</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage all your studio events and galleries.</p>
                </div>
            </div>
            <div className="bg-white rounded-2xl border border-rose-100/30 shadow-sm overflow-hidden">

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 md:p-6 border-b border-rose-100/30 bg-rose-50/5">
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search events..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white text-slate-800"
                            />
                        </div>

                        <div className="flex items-center gap-1 p-1 bg-slate-50 border border-slate-200 rounded-lg shrink-0">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={`p-1.5 rounded transition-all cursor-pointer ${viewMode === "grid"
                                    ? "bg-white text-rose-500 shadow-sm font-bold"
                                    : "text-slate-400 hover:text-slate-700"
                                    }`}
                                title="Grid View"
                            >
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode("list")}
                                className={`p-1.5 rounded transition-all cursor-pointer ${viewMode === "list"
                                    ? "bg-white text-rose-500 shadow-sm font-bold"
                                    : "text-slate-400 hover:text-slate-700"
                                    }`}
                                title="List View"
                            >
                                <List className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleOpenAddEvent}
                            className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-rose-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:from-amber-500 hover:to-rose-600 transition-all shadow-md shadow-rose-500/10 cursor-pointer whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Create Event</span>
                        </button>
                    </div>
                </div>

                {viewMode === "grid" ? (
                    loading ? (
                        <div className="p-8 flex items-center justify-center min-h-[400px]">
                            <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
                        </div>
                    ) : currentEvents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-3 md:p-6 bg-slate-50/30">
                            {currentEvents.map((event) => {
                                let badgeColor = "bg-slate-50 text-slate-600 border border-slate-200/50";
                                if (event.status === "Live") badgeColor = "bg-emerald-50 text-emerald-700 border border-emerald-200/50";
                                if (event.status === "Proofing") badgeColor = "bg-amber-50 text-amber-700 border border-amber-200/50";
                                if (event.status === "Ended") badgeColor = "bg-purple-50 text-purple-700 border border-purple-200/50";
                                if (event.status === "Draft") badgeColor = "bg-slate-100 text-slate-700 border border-slate-200/50";
                                let coverImage = event.coverImage ? `${BASE_URL}${event.coverImage}` : "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?q=80&w=800&auto=format&fit=crop";
                                return (
                                    <div
                                        key={event._id}
                                        className="group bg-white rounded-2xl border border-rose-100/30 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col cursor-pointer"
                                        onClick={() => handleOpenView(event)}
                                    >
                                        {/* Cover Image & Status Badge */}
                                        <div className="h-44 w-full overflow-hidden relative bg-slate-50 shrink-0">
                                            <img
                                                src={coverImage}
                                                alt={event.eventName}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${badgeColor}`}>
                                                {event.status}
                                            </span>

                                            {/* Hover Toolbar overlay */}
                                            <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenView(event);
                                                    }}
                                                    className="p-2 bg-white rounded-full text-slate-700 hover:text-rose-500 transition-colors shadow-md hover:cursor-pointer"
                                                    title="Open Gallery"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenEdit(event);
                                                    }}
                                                    className="p-2 bg-white rounded-full text-slate-700 hover:text-blue-500 transition-colors shadow-md hover:cursor-pointer"
                                                    title="Edit settings"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenDelete(event);
                                                    }}
                                                    className="p-2 bg-white rounded-full text-slate-700 hover:text-red-500 transition-colors shadow-md hover:cursor-pointer"
                                                    title="Delete Event"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Content info */}
                                        <div className="p-5 flex-1 flex flex-col justify-between">
                                            <div>
                                                <h3 className="font-extrabold text-slate-800 text-sm leading-snug group-hover:text-rose-500 transition-colors line-clamp-1">
                                                    {event.eventName}
                                                </h3>
                                                <p className="text-[11px] text-slate-400 font-semibold mt-1">Client: {event.clientName}</p>

                                                <div className="flex flex-col gap-1.5 mt-3 text-[11px] text-slate-500 font-medium">
                                                    <span className="flex items-center gap-1.5">
                                                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        {new Date(event.eventDate).toLocaleDateString()}
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        {event.location}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-5 pt-3.5 border-t border-rose-100/20 flex justify-between items-center text-[11px] font-bold text-slate-500">
                                                <div className="flex items-center gap-1">
                                                    <ImageIcon className="w-3.5 h-3.5 text-rose-400" />
                                                    <span>{event.photoCount || 0} photos</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Users className="w-3.5 h-3.5 text-amber-500" />
                                                    <span>{event.eventType}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-12 text-center text-slate-500 text-sm">No events found.</div>
                    )
                ) : (
                    loading ? (
                        <div className="p-12 flex flex-col items-center justify-center text-center">
                            <div className="w-10 h-10 border-4 border-rose-200 border-t-rose-500 rounded-full animate-spin mb-4" />
                            <p className="text-sm font-bold text-slate-500">Loading events...</p>
                        </div>
                    ) : (
                        <DataTable
                            columns={columns}
                            data={currentEvents}
                            emptyStateMessage="No events found."
                            variant="rose" />
                    )
                )}

                {totalEvents > 0 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages || 1}
                        onPageChange={setCurrentPage}
                        itemName="events"
                        currentCount={currentEvents.length}
                        totalCount={totalEvents}
                        variant="rose"
                    />
                )}
            </div>

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Event"
                message={`Are you sure you want to delete "${selectedEvent?.eventName}"? This action cannot be undone.`}
            />

            {/* Toast Notification */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-[slideUp_0.3s_ease-out] ${toastType === 'error' ? 'bg-red-500 text-white' : 'bg-slate-800 text-white'}`}>
                    <span className="text-sm font-semibold">{toast}</span>
                </div>
            )}
        </div>
    );
};

export default StudioEvents;