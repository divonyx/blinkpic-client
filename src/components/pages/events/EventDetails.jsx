import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router-dom";
import StatsCard from "../../ui/StatsCard";
import eventsServices from "../../redux/services/adminServices/eventsServices";
import { BASE_URL } from "../../../config/api";
import {
  ArrowLeft, Calendar, Camera, Images,
  Search, Globe, Eye, Clock, Download,
  Share2, Mail, Phone, MapPin, CheckCircle, X,
  Lock, Droplet, Timer, Users, Shield,
} from "lucide-react";

const EventDetails = ({ eventId, onClose }) => {
  const { id: routeId } = useParams();
  const id = eventId || routeId;
  const isDrawer = !!eventId;
  const [currentEvent, setCurrentEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    const fetchEventDetails = async () => {
      setLoading(true);
      try {
        const res = await eventsServices.getEventById(id);
        setCurrentEvent(res.data);
      } catch (err) {
        showToast(err.response?.data?.message || "Failed to fetch event details");
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchEventDetails();
    }
  }, [id]);

  useEffect(() => {
    if (isDrawer) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isDrawer]);

  if (loading) {
    if (isDrawer) {
      return (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs animate-fadeIn cursor-pointer" onClick={onClose} />
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex items-center justify-center p-6 animate-slideInRight">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      );
    }
    return (
      <div className="p-10 flex justify-center items-center h-full min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!currentEvent) {
    if (isDrawer) {
      return (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs animate-fadeIn cursor-pointer" />
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-center items-center p-6 animate-slideInRight">
            <h1 className="text-xl font-bold text-slate-900">Event Not Found</h1>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold cursor-pointer">
              Close
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Event Not Found</h1>
        <Link
          to="/admin/events"
          className="text-indigo-600 hover:underline mt-4 inline-block font-semibold">
          Return to Events
        </Link>
      </div>
    );
  }

  const analytics = currentEvent.analytics || {};
  const faceAI = analytics.faceAI || {};
  const sharing = analytics.sharing || {};
  const visitorTraffic = analytics.visitorTraffic || {};

  const coverImageUrl = currentEvent.coverImage
    ? `${BASE_URL}${currentEvent.coverImage}`
    : null;

  const studioName = currentEvent.studio?.studioName || currentEvent.studioOwner || "Unknown Studio";

  if (isDrawer) {
    return createPortal(
      <div className="fixed inset-0 z-[9999] flex justify-end">
        <div
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs animate-fadeIn cursor-pointer" />

        <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-slideInRight z-10">

          <div className="flex-none p-5 border-b border-slate-100 flex items-center justify-between bg-white">
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                Read-Only Inspector
              </span>
              <h3 className="font-extrabold text-slate-900 text-lg leading-snug mt-0.5 truncate">
                {currentEvent.eventName}
              </h3>
              <span className="text-xs text-slate-500">
                Managed by:{" "}
                <span className="font-semibold text-slate-800">{studioName}</span>
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition cursor-pointer flex-none ml-3"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {coverImageUrl && (
              <div className="w-full h-44 sm:h-52 overflow-hidden flex-none">
                <img
                  src={coverImageUrl}
                  alt={currentEvent.eventName}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              </div>
            )}

            <div className="p-5 space-y-5">

              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${currentEvent.status === "Live" || currentEvent.status === "Active"
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
                  }`}>
                  {currentEvent.status || "Live"}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {currentEvent.eventType}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <StatMiniCard
                  icon={<Images size={20} className="text-indigo-600" />}
                  label="Total Photos"
                  value={currentEvent.photoCount ?? 0}
                  bg="bg-indigo-50"
                />
                <StatMiniCard
                  icon={<Search size={20} className="text-purple-600" />}
                  label="Face Searches"
                  value={currentEvent.faceSearches ?? 0}
                  bg="bg-purple-50"
                />
              </div>

              <InfoSection title="Event Information">
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem icon={<Camera size={14} />} label="Type" value={currentEvent.eventType} />
                  <InfoItem
                    icon={<Calendar size={14} />}
                    label="Date"
                    value={currentEvent.eventDate ? new Date(currentEvent.eventDate).toLocaleDateString() : "N/A"}
                  />
                  <InfoItem
                    icon={<Clock size={14} />}
                    label="Created"
                    value={currentEvent.createdAt ? new Date(currentEvent.createdAt).toLocaleDateString() : "N/A"}
                  />
                  <InfoItem icon={<Timer size={14} />} label="Expiry" value={currentEvent.galleryExpiry || "N/A"} />
                  <InfoItem
                    icon={<Shield size={14} />}
                    label="Successful Searches"
                    value={`${currentEvent.faceSearches ?? 0} / ${currentEvent.successfulSearches ?? 0}`}
                  />
                </div>
              </InfoSection>

              <InfoSection title="Client & Location">
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem icon={<Users size={14} />} label="Client" value={currentEvent.clientName} />
                  <InfoItem icon={<Mail size={14} />} label="Email" value={currentEvent.clientEmail} />
                  <InfoItem icon={<Phone size={14} />} label="Phone" value={currentEvent.clientPhoneNo} />
                  <InfoItem icon={<MapPin size={14} />} label="Location" value={currentEvent.location} />
                </div>
              </InfoSection>

            </div>
          </div>

          <div className="flex-none p-4 border-t border-slate-200 bg-white flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 text-center py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-xs transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 w-full max-w-full overflow-x-hidden">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 left-5 sm:left-auto bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
          <CheckCircle className="text-emerald-400" size={20} />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div className="min-w-0">
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4 font-semibold"
          >
            <ArrowLeft size={18} />
            Back to Events
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 break-words">
            {currentEvent.eventName}
          </h1>

          <p className="text-slate-500 mt-2">
            Managed by{" "}
            <span className="font-semibold text-slate-800">{studioName}</span>
          </p>
        </div>

        {currentEvent.eventLink && (
          <a
            href={currentEvent.eventLink}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition cursor-pointer shadow-sm font-semibold whitespace-nowrap"
          >
            View Gallery
          </a>
        )}
      </div>

      {/* Cover image */}
      {coverImageUrl && (
        <div className="w-full h-48 sm:h-64 rounded-2xl overflow-hidden mb-8 border border-slate-200 shadow-sm">
          <img
            src={coverImageUrl}
            alt={currentEvent.eventName}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.parentElement.style.display = "none"; }}
          />
        </div>
      )}

      {/* 2 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 mb-8">
        <StatsCard
          title="Total Photos"
          value={String(currentEvent.photoCount ?? 0)}
          icon={<Images size={28} className="text-indigo-600" />}
        />
        <StatsCard
          title="Face Searches"
          value={String(currentEvent.faceSearches ?? 0)}
          icon={<Search size={28} className="text-purple-600" />}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Event Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoItemLg icon={<Camera size={16} />} label="Event Type" value={currentEvent.eventType} />
              <InfoItemLg
                icon={<Calendar size={16} />}
                label="Event Date"
                value={currentEvent.eventDate ? new Date(currentEvent.eventDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
              />
              <InfoItemLg
                icon={<Clock size={16} />}
                label="Created On"
                value={currentEvent.createdAt ? new Date(currentEvent.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
              />
              <InfoItemLg icon={<Globe size={16} />} label="Status" value={currentEvent.status || "Live"} />
              <InfoItemLg icon={<Globe size={16} />} label="Gallery Mode" value={currentEvent.galleryMode} />
              <InfoItemLg icon={<Timer size={16} />} label="Gallery Expiry" value={currentEvent.galleryExpiry || "No Expiry"} />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Client & Location Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoItemLg icon={<Users size={16} />} label="Client Name" value={currentEvent.clientName} />
              <InfoItemLg icon={<Mail size={16} />} label="Client Email" value={currentEvent.clientEmail} />
              <InfoItemLg icon={<Phone size={16} />} label="Client Phone" value={currentEvent.clientPhoneNo} />
              <InfoItemLg icon={<MapPin size={16} />} label="Location" value={currentEvent.location} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoSection = ({ title, children }) => (
  <div className="bg-slate-50 rounded-xl border border-slate-100 p-4">
    <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">
      {title}
    </h4>
    {children}
  </div>
);

const StatMiniCard = ({ icon, label, value, bg }) => (
  <div className={`${bg} rounded-xl p-3 flex flex-col gap-1`}>
    <div className="flex items-center gap-2">
      {icon}
      <span className="text-xs text-slate-500 font-medium">{label}</span>
    </div>
    <span className="text-2xl font-bold text-slate-900">{value}</span>
  </div>
);

const InfoItem = ({ icon, label, value }) => (
  <div>
    <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mb-0.5">
      {icon}
      <span className="uppercase tracking-wide font-semibold">{label}</span>
    </div>
    <p className="font-semibold text-slate-900 text-sm break-words">{value || "N/A"}</p>
  </div>
);

const InfoItemLg = ({ icon, label, value }) => (
  <div>
    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
      {icon}
      <span>{label}</span>
    </div>
    <p className="font-semibold text-slate-900 text-sm break-words">{value || "N/A"}</p>
  </div>
);

export default EventDetails;