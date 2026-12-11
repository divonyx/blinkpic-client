import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import studioService from "../../redux/services/adminServices/studioService";
import EventDetails from "../events/EventDetails";
import StatsCard from "../../ui/StatsCard";
import DataTable from "../../ui/DataTable";
import Pagination from "../../ui/Pagination";
import {
  ArrowLeft, Building2, Images, FolderOpen,
  PauseCircle, PlayCircle, Mail, Phone, User, MapPin,
  Calendar, Clock, UserCheck, UserX, CheckCircle,
} from "lucide-react";

const getPlanName = (plan) => {
  if (!plan) return "None";
  if (typeof plan === "object") return plan.planName || plan.name || "None";
  if (/^[a-f0-9]{24}$/i.test(plan)) return "None";
  return plan;
};

const formatPlanStorage = (storageLimitStr) => {
  if (!storageLimitStr) return "N/A";
  const mb = parseFloat(storageLimitStr);
  if (isNaN(mb)) return storageLimitStr;
  if (mb >= 1024 * 1024) return `${(mb / (1024 * 1024)).toFixed(1)} TB`;
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb.toFixed(0)} MB`;
};

const StudioDetails = () => {
  const { id } = useParams();

  const [currentStudio, setCurrentStudio] = useState(null);
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchStudio = async () => {
    setLoading(true);
    try {
      const res = await studioService.getStudioById(id);
      setCurrentStudio(res.data.studio);
      setRecentEvents(res.data.events || []);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to fetch studio details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchStudio();
    }
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    let apiStatus = "active";
    if (newStatus === "Suspended") apiStatus = "rejected";
    if (newStatus === "Pending") apiStatus = "pending";

    try {
      await studioService.updateStudioStatus(id, apiStatus);
      showToast(`Studio status changed to ${newStatus}`);
      setCurrentStudio((prev) => ({ ...prev, status: apiStatus }));
    } catch (err) {
      showToast(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="p-6 sm:p-10 flex justify-center items-center h-full min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!currentStudio) {
    return (
      <div className="p-6 sm:p-10">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Studio not found
        </h1>
        <Link to="/admin/studios" className="text-indigo-600 hover:underline mt-4 inline-block">
          Return to Studios
        </Link>
      </div>
    );
  }

  let displayStatus = "Active";
  if (currentStudio.status === "pending") displayStatus = "Pending";
  if (currentStudio.status === "rejected") displayStatus = "Suspended";

  const totalPhotos = currentStudio.totalPhotos || 0;
  const totalEvents = currentStudio.totalEvents || 0;
  const planName = getPlanName(currentStudio.subscriptionPlan);
  const plan = typeof currentStudio.subscriptionPlan === "object" ? currentStudio.subscriptionPlan : null;
  const storageInfo = currentStudio.storageInfo || {};
  const usedStorageDisplay = storageInfo.usedStorage || "0 MB";
  const usedStorageBytes = storageInfo.usedStorageBytes || 0;
  const totalStorageMBStr = plan?.storageLimit || "0";
  const totalStorageMB = parseFloat(totalStorageMBStr) || 0;
  const totalStorageBytes = totalStorageMB * 1024 * 1024;
  const storagePercentage = totalStorageBytes > 0
    ? Math.min(100, parseFloat(((usedStorageBytes / totalStorageBytes) * 100).toFixed(2)))
    : 0;

  const maxEvents = plan ? parseInt(plan.maxEvents) || 0 : 0;
  const eventsPercentage = maxEvents > 0 ? Math.min(100, parseFloat(((totalEvents / maxEvents) * 100).toFixed(2))) : 0;
  const maxPhotos = plan ? parseInt(plan.maxPhotos) || 0 : 0;
  const photosPercentage = maxPhotos > 0 ? Math.min(100, parseFloat(((totalPhotos / maxPhotos) * 100).toFixed(2))) : 0;

  const columns = [
    {
      header: "Event",
      accessor: "eventName",
      render: (event) => (
        <div>
          <p className="font-semibold text-slate-900">{event.eventName}</p>
        </div>
      ),
    },
    {
      header: "Client Name",
      accessor: "clientName",
      render: (event) => (
        <div>
          <p className="font-semibold text-slate-900">{event.clientName}</p>
        </div>
      ),
    },
    {
      header: "Event Type",
      accessor: "eventType",
      render: (event) => (
        <div>
          <p className="font-semibold text-slate-900 capitalize">{event.eventType}</p>
        </div>
      ),
    },
    {
      header: "Location",
      accessor: "location",
      render: (event) => (
        <div>
          <p className="font-semibold text-slate-900">{event.location}</p>
        </div>
      ),
    },
    {
      header: "Photos",
      accessor: "photoCount",
      cellClassName: "font-medium text-slate-900",
      render: (event) => <span>{(event.photoCount || 0).toLocaleString()}</span>,
    },
    {
      header: "Date",
      accessor: "eventDate",
      cellClassName: "text-slate-600",
      render: (event) => (
        <span>
          {event.eventDate ? new Date(event.eventDate).toLocaleDateString() : "N/A"}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (event) => (
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${event.status === "Live" || event.status === "Active"
            ? "bg-green-100 text-green-700"
            : "bg-slate-100 text-slate-700"
            }`}
        >
          {event.status}
        </span>
      ),
    },
    {
      header: "Action",
      accessor: "_id",
      render: (event) => (
        <button
          onClick={() => setSelectedEventId(event._id)}
          className="px-3 py-1 text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg transition cursor-pointer whitespace-nowrap"
        >
          View Details
        </button>
      ),
    },
  ];

  return (
    <div className="p-4 sm:p-6 md:p-8 w-full max-w-full overflow-x-hidden">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 left-5 sm:left-auto bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
          <CheckCircle className="text-emerald-400 shrink-0" size={20} />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div className="min-w-0">
          <Link
            to="/admin/studios"
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4"
          >
            <ArrowLeft size={18} />
            Back to Studios
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 break-words">
            {currentStudio.studioName || currentStudio.fullName}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mt-2">
            <span className="text-sm text-slate-500">{planName} Plan</span>

            <span className="w-1 h-1 bg-slate-400 rounded-full"></span>

            <span
              className={`text-sm font-bold px-2.5 py-0.5 rounded-full border ${displayStatus === "Active"
                ? "bg-green-50 text-green-700 border-green-200"
                : displayStatus === "Pending"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-red-50 text-red-700 border-red-200"
                }`}
            >
              {displayStatus}
            </span>
          </div>

          <p className="text-slate-500 mt-2 break-words">
            Owner: {currentStudio.fullName}
          </p>
        </div>

        {displayStatus === "Pending" ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleStatusChange("Active")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition cursor-pointer"
            >
              <UserCheck size={18} />
              Accept Studio
            </button>
            <button
              onClick={() => handleStatusChange("Suspended")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
            >
              <UserX size={18} />
              Reject Studio
            </button>
          </div>
        ) : (
          <button
            onClick={() =>
              handleStatusChange(displayStatus === "Active" ? "Suspended" : "Active")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition cursor-pointer whitespace-nowrap ${displayStatus === "Active"
              ? "bg-red-50 text-red-600 hover:bg-red-100"
              : "bg-green-50 text-green-600 hover:bg-green-100"
              }`}
          >
            {displayStatus === "Active" ? (
              <>
                <PauseCircle size={18} />
                Suspend Studio
              </>
            ) : (
              <>
                <PlayCircle size={18} />
                Activate Studio
              </>
            )}
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6 mb-8">
        <StatsCard
          title="Total Events"
          value={String(totalEvents)}
          change=""
          positive={true}
          icon={<FolderOpen size={28} className="text-indigo-600" />}
          subtitle=""
        />
        <StatsCard
          title="Photos Uploaded"
          value={String(totalPhotos)}
          change=""
          positive={true}
          icon={<Images size={28} className="text-purple-600" />}
          subtitle=""
        />
        <StatsCard
          title="Storage Used"
          value={usedStorageDisplay}
          change=""
          positive={true}
          icon={<Building2 size={28} className="text-emerald-600" />}
          subtitle=""
        />
      </div>

      {/* Info + Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-6">
            Studio Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InfoItem
              icon={<User size={16} />}
              label="Owner"
              value={currentStudio.fullName}
            />
            <InfoItem
              icon={<Mail size={16} />}
              label="Email"
              value={currentStudio.email}
            />
            <InfoItem
              icon={<Phone size={16} />}
              label="Phone"
              value={currentStudio.phoneNumber || "N/A"}
            />
            <InfoItem
              icon={<MapPin size={16} />}
              label="Address"
              value={currentStudio.address || "N/A"}
            />
            <InfoItem
              icon={<Calendar size={16} />}
              label="Joined Date"
              value={
                currentStudio.createdAt
                  ? new Date(currentStudio.createdAt).toLocaleDateString()
                  : "N/A"
              }
            />
            <InfoItem
              icon={<Clock size={16} />}
              label="Last Updated"
              value={
                currentStudio.updatedAt
                  ? new Date(currentStudio.updatedAt).toLocaleDateString()
                  : "N/A"
              }
            />
            {currentStudio.subscriptionStartDate && (
              <InfoItem
                icon={<Calendar size={16} />}
                label="Subscription Start"
                value={new Date(currentStudio.subscriptionStartDate).toLocaleDateString()}
              />
            )}
            {currentStudio.subscriptionEndDate && (
              <InfoItem
                icon={<Calendar size={16} />}
                label="Subscription Ends"
                value={new Date(currentStudio.subscriptionEndDate).toLocaleDateString()}
              />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-semibold mb-6">Usage Overview</h2>
          <UsageBar
            label="Storage Usage"
            value={`${usedStorageDisplay} / ${formatPlanStorage(plan?.storageLimit)}`}
            percentage={storagePercentage}
          />
          <UsageBar
            label="Events Used"
            value={`${totalEvents} / ${maxEvents > 0 ? maxEvents : "Unlimited"}`}
            percentage={eventsPercentage}
          />
          <UsageBar
            label="Photos Uploaded"
            value={`${totalPhotos.toLocaleString()} / ${maxPhotos > 0 ? maxPhotos.toLocaleString() : "Unlimited"}`}
            percentage={photosPercentage}
          />
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Recent Events</h2>
        </div>

        <div className="overflow-x-auto">
          <DataTable
            columns={columns}
            data={recentEvents}
            emptyStateMessage="No events to display for this studio yet."
          />
        </div>

        {recentEvents.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={1}
            onPageChange={setCurrentPage}
            itemName="events"
            currentCount={recentEvents.length}
            totalCount={recentEvents.length}
          />
        )}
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

const InfoItem = ({ icon, label, value }) => (
  <div className="min-w-0">
    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
      {icon}
      <span>{label}</span>
    </div>
    <p className="font-medium text-slate-900 break-words">{value || "N/A"}</p>
  </div>
);

const UsageBar = ({ label, value, percentage }) => (
  <div className="mb-6">
    <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-medium text-slate-900">{value}</span>
    </div>
    <div className="w-full h-2 bg-slate-100 rounded-full">
      <div
        className={`h-2 rounded-full transition-all ${percentage > 90 ? "bg-red-500" : percentage > 70 ? "bg-amber-500" : "bg-indigo-600"}`}
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
    <span className="text-xs text-slate-400 mt-1 block">{percentage.toFixed(1)}% used</span>
  </div>
);

export default StudioDetails;