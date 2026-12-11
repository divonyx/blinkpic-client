import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import notificationService from "../../redux/services/adminServices/notificationService";
import StatsCard from "../../ui/StatsCard";
import {
    Bell, Trash2, X, ShieldAlert,
    AlertTriangle, CheckCircle, Info,
} from "lucide-react";

const Notifications = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("feed");
    const [notifications, setNotifications] = useState([]);
    const [selectedNotifId, setSelectedNotifId] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [severityFilter, setSeverityFilter] = useState("All");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedIds, setSelectedIds] = useState([]);
    const [toast, setToast] = useState("");

    const [prefChannels, setPrefChannels] = useState({
        compliance: { email: true, push: true, webhook: true },
        system: { email: false, push: true, webhook: true },
        studio: { email: true, push: true, webhook: false },
        billing: { email: true, push: false, webhook: false },
        support: { email: true, push: true, webhook: true },
    });

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 3000);
    };

    const formatTime = (createdAt) => {
        if (!createdAt) return "";
        const diffMs = Date.now() - new Date(createdAt).getTime();
        const diffMin = Math.floor(diffMs / 60000);
        if (diffMin < 1) return "Just now";
        if (diffMin < 60) return `${diffMin} mins ago`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr} ${diffHr === 1 ? "hour" : "hours"} ago`;
        const diffDay = Math.floor(diffHr / 24);
        return `${diffDay} ${diffDay === 1 ? "day" : "days"} ago`;
    };

    const mapApiNotification = (item) => {
        const category = item.type || "system";

        let severity = "info";
        if (item.title?.toLowerCase().includes("flag") || item.message?.toLowerCase().includes("flagged") || category === "compliance") {
            severity = "critical";
        } else if (item.message?.toLowerCase().includes("limit") || item.message?.toLowerCase().includes("capacity") || item.title?.toLowerCase().includes("alert")) {
            severity = "warning";
        } else if (item.title?.toLowerCase().includes("upgrade") || item.title?.toLowerCase().includes("success")) {
            severity = "success";
        }

        let actionUrl = "/admin/dashboard";
        if (category === "compliance" || item.message?.includes("event")) {
            actionUrl = "/admin/events";
        } else if (category === "studio") {
            actionUrl = "/admin/studios";
        } else if (category === "billing") {
            actionUrl = "/admin/revenue";
        } else if (category === "support") {
            actionUrl = "/admin/support";
        }

        return {
            id: item._id,
            title: item.title || "Notification",
            message: item.message || "",
            time: formatTime(item.createdAt),
            timestamp: new Date(item.createdAt).getTime(),
            category: category,
            severity: severity,
            read: item.isRead || false,
            actionUrl: actionUrl
        };
    };

    // Load and setup data
    const loadNotifications = async () => {
        try {
            const res = await notificationService.getNotifications();
            if (res && res.data) {
                const mapped = (res.data.notifications || []).map(mapApiNotification);
                setNotifications(mapped);
            }
        } catch (err) {
            console.error("Failed to load notifications in page", err);
            showToast("Failed to load notifications from server.");
        }
    };

    useEffect(() => {
        loadNotifications();

        const handleSync = () => {
            loadNotifications();
        };

        window.addEventListener("notifications_updated", handleSync);
        window.addEventListener("storage", handleSync);

        return () => {
            window.removeEventListener("notifications_updated", handleSync);
            window.removeEventListener("storage", handleSync);
        };
    }, []);

    const handleMarkAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            window.dispatchEvent(new Event("notifications_updated"));
            showToast("Notification marked as read.");
        } catch (err) {
            console.error("Failed to mark read", err);
            showToast("Failed to mark as read.");
        }
    };

    const handleMarkAsUnread = (id) => {
        showToast("Mark as unread is not supported by backend.");
    };

    const handleDelete = async (id) => {
        try {
            await notificationService.deleteNotification(id);
            if (selectedNotifId === id) setSelectedNotifId(null);
            setSelectedIds(selectedIds.filter((item) => item !== id));
            window.dispatchEvent(new Event("notifications_updated"));
            showToast("Notification deleted successfully.");
        } catch (err) {
            console.error("Failed to delete notification", err);
            showToast("Failed to delete notification.");
        }
    };

    const handleBulkMarkRead = async () => {
        if (selectedIds.length === 0) return;
        try {
            await Promise.all(selectedIds.map(id => notificationService.markAsRead(id)));
            setSelectedIds([]);
            window.dispatchEvent(new Event("notifications_updated"));
            showToast(`Marked ${selectedIds.length} notification(s) as read.`);
        } catch (err) {
            console.error("Failed to mark selected read", err);
            showToast("Failed to mark selected read.");
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        try {
            await Promise.all(selectedIds.map(id => notificationService.deleteNotification(id)));
            if (selectedIds.includes(selectedNotifId)) setSelectedNotifId(null);
            setSelectedIds([]);
            window.dispatchEvent(new Event("notifications_updated"));
            showToast(`Deleted ${selectedIds.length} notification(s).`);
        } catch (err) {
            console.error("Failed to delete selected", err);
            showToast("Failed to delete selected.");
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllRead();
            window.dispatchEvent(new Event("notifications_updated"));
            showToast("All notifications marked as read.");
        } catch (err) {
            console.error("Failed to mark all read", err);
            showToast("Failed to mark all read.");
        }
    };

    const handleResetNotifications = async () => {
        try {
            await notificationService.clearAllNotifications();
            setSelectedNotifId(null);
            setSelectedIds([]);
            window.dispatchEvent(new Event("notifications_updated"));
            showToast("All notifications deleted.");
        } catch (err) {
            console.error("Failed to clear notifications", err);
            showToast("Failed to clear notifications.");
        }
    };

    const handleSavePreferences = (e) => {
        e.preventDefault();
        showToast("Preferences saved successfully!");
    };

    const togglePref = (category, channel) => {
        setPrefChannels((prev) => ({
            ...prev,
            [category]: {
                ...prev[category],
                [channel]: !prev[category][channel],
            },
        }));
    };

    const filteredNotifications = useMemo(() => {
        return notifications.filter((n) => {
            const matchesSearch =
                n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.message.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesSeverity = severityFilter === "All" || n.severity === severityFilter.toLowerCase();
            const matchesCategory = categoryFilter === "All" || n.category === categoryFilter.toLowerCase();

            let matchesStatus = true;
            if (statusFilter === "Unread") matchesStatus = !n.read;
            if (statusFilter === "Read") matchesStatus = n.read;

            return matchesSearch && matchesSeverity && matchesCategory && matchesStatus;
        });
    }, [notifications, searchQuery, severityFilter, categoryFilter, statusFilter]);

    const activeNotification = useMemo(() => {
        return notifications.find((n) => n.id === selectedNotifId) || null;
    }, [notifications, selectedNotifId]);

    const totalCount = notifications.length;
    const unreadCount = notifications.filter((n) => !n.read).length;
    const criticalCount = notifications.filter((n) => n.severity === "critical").length;
    const complianceCount = notifications.filter((n) => n.category === "compliance").length;

    return (
        <div className="p-8 mx-auto space-y-8 animate-fadeIn max-w-7xl">
            {/* Toast alert */}
            {toast && (
                <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
                    <CheckCircle className="text-emerald-400" size={20} />
                    <span className="text-sm font-semibold">{toast}</span>
                </div>
            )}

            <div className="space-y-4">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition font-semibold cursor-pointer group w-fit"
                >
                    <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                    Back
                </button>
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900">Notifications</h2>
                    <p className="text-sm text-slate-500 mt-1">Monitor system events, warnings, alerts, and platform notifications</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Alerts"
                    value={String(totalCount)}
                    subtitle="System historical logs"
                    change="All logs active"
                    icon={<Bell size={24} className="text-indigo-600" />}
                />
                <StatsCard
                    title="Unread Inbox"
                    value={String(unreadCount)}
                    subtitle="Needs review/actions"
                    change={unreadCount > 0 ? "Requires action" : "Inbox cleared"}
                    positive={unreadCount === 0}
                    icon={<BellRing size={24} className={unreadCount > 0 ? "text-amber-500 animate-pulse" : "text-slate-400"} />}
                />
                <StatsCard
                    title="Critical Alerts"
                    value={String(criticalCount)}
                    subtitle="Action highly critical"
                    change="Urgent attention required"
                    positive={criticalCount === 0}
                    icon={<ShieldAlert size={24} className="text-rose-600" />}
                />
                <StatsCard
                    title="Compliance Incidents"
                    value={String(complianceCount)}
                    subtitle="NSFW or copyright flags"
                    change="Event level flags"
                    icon={<AlertTriangle size={24} className="text-yellow-600" />}
                />
            </div>

            {/* Tab Switcher */}
            <div className="flex border-b border-slate-200 gap-6">
                <button
                    onClick={() => setActiveTab("feed")}
                    className={`pb-4 text-sm font-bold transition-all relative cursor-pointer ${activeTab === "feed"
                        ? "text-indigo-600"
                        : "text-slate-500 hover:text-slate-800"
                        }`}
                >
                    Notification Feed
                    {activeTab === "feed" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("preferences")}
                    className={`pb-4 text-sm font-bold transition-all relative cursor-pointer ${activeTab === "preferences"
                        ? "text-indigo-600"
                        : "text-slate-500 hover:text-slate-800"
                        }`}
                >
                    Alert Preferences
                    {activeTab === "preferences" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                    )}
                </button>
            </div>

            {/* Tab 1: Notification Feed */}
            {activeTab === "feed" && (
                <div className="space-y-6">
                    {/* Controls / Filter Header block */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Platform Activity Inbox</h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    {filteredNotifications.length} notification(s) matching criteria
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
                                {/* Search bar */}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 block uppercase">Search</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search title, message..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                                        />
                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    </div>
                                </div>

                                {/* Level/Severity Filter */}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 block uppercase">Severity</label>
                                    <div className="relative">
                                        <select
                                            value={severityFilter}
                                            onChange={(e) => setSeverityFilter(e.target.value)}
                                            className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-8 py-2 text-xs font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                                        >
                                            <option value="All">All Severities</option>
                                            <option value="Critical">Critical</option>
                                            <option value="Warning">Warning</option>
                                            <option value="Success">Success</option>
                                            <option value="Info">Info</option>
                                        </select>
                                        <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Category Filter */}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 block uppercase">Category</label>
                                    <div className="relative">
                                        <select
                                            value={categoryFilter}
                                            onChange={(e) => setCategoryFilter(e.target.value)}
                                            className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-8 py-2 text-xs font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                                        >
                                            <option value="All">All Categories</option>
                                            <option value="Compliance">Compliance</option>
                                            <option value="System">System</option>
                                            <option value="Studio">Studio</option>
                                            <option value="Billing">Billing</option>
                                            <option value="Support">Support</option>
                                        </select>
                                        <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Status Filter */}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 block uppercase">Status</label>
                                    <div className="relative">
                                        <select
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                            className="appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-8 py-2 text-xs font-semibold text-slate-700 outline-none hover:border-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition"
                                        >
                                            <option value="All">All Statuses</option>
                                            <option value="Unread">Unread</option>
                                            <option value="Read">Read</option>
                                        </select>
                                        <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Bar */}
                        <div className="flex flex-wrap items-center justify-between border-t border-slate-100 pt-4 gap-3">
                            <div className="flex items-center gap-2">
                                <button
                                    disabled={selectedIds.length === 0}
                                    onClick={handleBulkMarkRead}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${selectedIds.length > 0
                                        ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer border border-indigo-100"
                                        : "bg-slate-50 text-slate-400 border border-slate-100 cursor-not-allowed"
                                        }`}
                                >
                                    <Check size={14} />
                                    Mark Read ({selectedIds.length})
                                </button>
                                <button
                                    disabled={selectedIds.length === 0}
                                    onClick={handleBulkDelete}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${selectedIds.length > 0
                                        ? "bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer border border-rose-100"
                                        : "bg-slate-50 text-slate-400 border border-slate-100 cursor-not-allowed"
                                        }`}
                                >
                                    <Trash2 size={14} />
                                    Delete Selected ({selectedIds.length})
                                </button>
                            </div>

                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAllRead}
                                        className="px-3.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition cursor-pointer flex items-center gap-1.5"
                                    >
                                        <Check size={14} />
                                        Mark All Read
                                    </button>
                                )}
                                <button
                                    onClick={handleResetNotifications}
                                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer flex items-center gap-1.5"
                                    title="Reset list state back to standard mock layout"
                                >
                                    <RotateCcw size={14} />
                                    Reset Defaults
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* List Component */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-slate-100">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Notifications
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Stay updated with recent activities
                                </p>
                            </div>

                            <button
                                onClick={handleResetNotifications}
                                className="text-red-500 font-semibold text-sm hover:text-red-700 transition"
                            >
                                Clear All
                            </button>
                        </div>

                        {/* Notification List */}
                        <div>
                            {filteredNotifications.length > 0 ? (
                                filteredNotifications.map((notif) => {
                                    const getIcon = () => {
                                        if (notif.severity === "critical") {
                                            return (
                                                <ShieldAlert
                                                    className="w-5 h-5 text-red-500"
                                                />
                                            );
                                        }

                                        if (notif.severity === "warning") {
                                            return (
                                                <AlertTriangle
                                                    className="w-5 h-5 text-yellow-500"
                                                />
                                            );
                                        }

                                        if (notif.severity === "success") {
                                            return (
                                                <CheckCircle
                                                    className="w-5 h-5 text-green-500"
                                                />
                                            );
                                        }

                                        return (
                                            <Info
                                                className="w-5 h-5 text-blue-500"
                                            />
                                        );
                                    };

                                    return (
                                        <div
                                            key={notif.id}
                                            className={`flex items-start gap-4 p-5 border-b border-slate-100 hover:bg-slate-50 transition ${!notif.read
                                                ? "bg-indigo-50/30"
                                                : ""
                                                }`}
                                        >
                                            {/* Icon */}
                                            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                                                {getIcon()}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-slate-900">
                                                    {notif.title}
                                                </h3>

                                                <p className="text-sm text-slate-600 mt-1">
                                                    {notif.message}
                                                </p>

                                                <span className="text-xs text-slate-400 mt-2 block">
                                                    {notif.time}
                                                </span>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-3">
                                                {!notif.read && (
                                                    <button
                                                        onClick={() =>
                                                            handleMarkAsRead(notif.id)
                                                        }
                                                        className="text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        <Check size={18} />
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() =>
                                                        handleDelete(notif.id)
                                                    }
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="py-16 text-center">
                                    <Bell
                                        size={40}
                                        className="mx-auto text-slate-300"
                                    />

                                    <h3 className="mt-3 font-semibold text-slate-700">
                                        No Notifications
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                        You're all caught up.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Tab 2: Alert Preferences Settings Panel */}
            {activeTab === "preferences" && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-3xl mx-auto space-y-6">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Sliders className="text-indigo-600" size={20} />
                            Notification Settings
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Select which channels (Email, Web Push or Webhooks) should be triggered for each category of system events.
                        </p>
                    </div>

                    <form onSubmit={handleSavePreferences} className="space-y-6">
                        <div className="border border-slate-150 rounded-xl divide-y divide-slate-150 overflow-hidden">
                            {/* Table header */}
                            <div className="grid grid-cols-12 bg-slate-50/50 p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <div className="col-span-6">System Event Category</div>
                                <div className="col-span-2 text-center">Email</div>
                                <div className="col-span-2 text-center">Push</div>
                                <div className="col-span-2 text-center">Webhook</div>
                            </div>

                            {/* Rows */}
                            {Object.keys(prefChannels).map((cat) => {
                                const prettyName = cat.charAt(0).toUpperCase() + cat.slice(1);
                                const getDesc = () => {
                                    if (cat === "compliance") return "Triggered on NSFW audits, reported galleries, and blocks.";
                                    if (cat === "system") return "Triggered on AWS S3 limits, server metrics, backup tasks.";
                                    if (cat === "studio") return "Triggered on studio registrations, credential resets, status modifications.";
                                    if (cat === "billing") return "Triggered on premium contract adjustments and revenue payouts.";
                                    return "Triggered on new client support ticket creation or resolution.";
                                };

                                return (
                                    <div key={cat} className="grid grid-cols-12 items-center p-4 text-sm">
                                        <div className="col-span-6 space-y-0.5 pr-4">
                                            <span className="font-bold text-slate-800 uppercase text-xs tracking-wider">{prettyName} Alerts</span>
                                            <p className="text-slate-500 text-xs font-normal leading-relaxed">{getDesc()}</p>
                                        </div>

                                        <div className="col-span-2 flex justify-center">
                                            <button
                                                type="button"
                                                onClick={() => togglePref(cat, "email")}
                                                className={`w-10 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${prefChannels[cat].email ? "bg-indigo-600" : "bg-slate-200"
                                                    }`}
                                            >
                                                <div
                                                    className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${prefChannels[cat].email ? "translate-x-4" : ""
                                                        }`}
                                                >
                                                    <Mail size={10} className={prefChannels[cat].email ? "text-indigo-600" : "text-slate-400"} />
                                                </div>
                                            </button>
                                        </div>

                                        <div className="col-span-2 flex justify-center">
                                            <button
                                                type="button"
                                                onClick={() => togglePref(cat, "push")}
                                                className={`w-10 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${prefChannels[cat].push ? "bg-indigo-600" : "bg-slate-200"
                                                    }`}
                                            >
                                                <div
                                                    className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${prefChannels[cat].push ? "translate-x-4" : ""
                                                        }`}
                                                >
                                                    <Bell size={10} className={prefChannels[cat].push ? "text-indigo-600" : "text-slate-400"} />
                                                </div>
                                            </button>
                                        </div>

                                        <div className="col-span-2 flex justify-center">
                                            <button
                                                type="button"
                                                onClick={() => togglePref(cat, "webhook")}
                                                className={`w-10 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${prefChannels[cat].webhook ? "bg-indigo-600" : "bg-slate-200"
                                                    }`}
                                            >
                                                <div
                                                    className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${prefChannels[cat].webhook ? "translate-x-4" : ""
                                                        }`}
                                                >
                                                    <Webhook size={10} className={prefChannels[cat].webhook ? "text-indigo-600" : "text-slate-400"} />
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="submit"
                                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition cursor-pointer flex items-center gap-2 shadow-sm"
                            >
                                <Save size={16} />
                                Save Channel Configuration
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeNotification && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs cursor-pointer"
                        onClick={() => setSelectedNotifId(null)}
                    />
                    <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-slideInRight">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                                    Notification Inspector
                                </span>
                                <h3 className="font-extrabold text-slate-900 text-lg leading-snug">{activeNotification.title}</h3>
                                <span className="text-[11px] text-slate-500 font-medium">
                                    Category: <span className="font-bold uppercase text-[10px] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{activeNotification.category}</span>
                                </span>
                            </div>
                            <button
                                onClick={() => setSelectedNotifId(null)}
                                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            <div
                                className={`p-4 rounded-xl border flex gap-3.5 items-start transition ${activeNotification.severity === "critical"
                                    ? "bg-rose-50/80 border-rose-200 text-rose-800"
                                    : activeNotification.severity === "warning"
                                        ? "bg-amber-50/80 border-amber-200 text-amber-800"
                                        : activeNotification.severity === "success"
                                            ? "bg-emerald-50/80 border-emerald-200 text-emerald-800"
                                            : "bg-blue-50/80 border-blue-200 text-blue-800"
                                    }`}
                            >
                                {activeNotification.severity === "critical" ? (
                                    <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 animate-bounce" />
                                ) : activeNotification.severity === "warning" ? (
                                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
                                ) : activeNotification.severity === "success" ? (
                                    <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
                                ) : (
                                    <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
                                )}

                                <div className="space-y-0.5">
                                    <span className="font-bold text-xs text-slate-900 block capitalize">
                                        {activeNotification.severity} Severity Alert
                                    </span>
                                    <p className="text-[11px] text-slate-500 leading-normal">
                                        This is classified as a {activeNotification.severity} level event. Recommended actions and escalation paths are based on system settings.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <span className="text-[10px] font-bold text-slate-400 block uppercase">Alert Description</span>
                                <p className="text-slate-800 font-medium text-sm leading-relaxed bg-slate-50 p-4 border border-slate-150 rounded-xl whitespace-pre-wrap">
                                    {activeNotification.message}
                                </p>
                            </div>

                            <div className="space-y-3">
                                <span className="text-[10px] font-bold text-slate-400 block uppercase">Metadata details</span>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/20">
                                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Notification ID</span>
                                        <span className="text-sm font-extrabold text-slate-900 block mt-1">#{activeNotification.id}</span>
                                    </div>
                                    <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/20">
                                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Log Time</span>
                                        <span className="text-sm font-extrabold text-slate-900 block mt-1">{activeNotification.time}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <span className="text-[10px] font-bold text-slate-400 block uppercase">Contextual Actions</span>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => {
                                            setSelectedNotifId(null);
                                            navigate(activeNotification.actionUrl);
                                        }}
                                        className="w-full flex items-center justify-between px-4 py-3 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 transition rounded-xl text-xs font-bold text-indigo-700 cursor-pointer"
                                    >
                                        <span>Proceed to action page</span>
                                        <ExternalLink size={14} />
                                    </button>

                                    {!activeNotification.read ? (
                                        <button
                                            onClick={() => handleMarkAsRead(activeNotification.id)}
                                            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 transition rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                                        >
                                            <span>Mark this alert as read</span>
                                            <Check size={14} />
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleMarkAsUnread(activeNotification.id)}
                                            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 transition rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                                        >
                                            <span>Mark this alert as unread</span>
                                            <RotateCcw size={14} />
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleDelete(activeNotification.id)}
                                        className="w-full flex items-center justify-between px-4 py-3 bg-rose-50 border border-rose-100 hover:bg-rose-100 hover:border-rose-200 transition rounded-xl text-xs font-bold text-rose-700 cursor-pointer"
                                    >
                                        <span>Delete from history log</span>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Info size={15} className="text-slate-400" />
                            <span>This record represents an audit log event and is synchronized with local storage.</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notifications;
