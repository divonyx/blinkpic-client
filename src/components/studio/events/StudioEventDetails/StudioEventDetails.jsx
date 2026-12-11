import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, MapPin, Calendar, Loader2 } from "lucide-react";
import Overview from "./Overview";
import Photos from "./Photos";
import Sharing from "./Sharing";
import FaceAI from "./FaceAI";
import eventService from "../../../redux/services/studioServices/eventService";
import photoService from "../../../redux/services/studioServices/photoService";

const ALLOWED_STATUSES = ["Pending", "Live", "Completed"];

const StudioEventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [activeTab, setActiveTab] = useState("Overview");

    const [event, setEvent] = useState({});
    const [photos, setPhotos] = useState([]);
    const [photosLoading, setPhotosLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [statusUpdating, setStatusUpdating] = useState(false);

    const [toast, setToast] = useState("");
    const [toastType, setToastType] = useState("success");

    const showToast = (msg, type = "success") => {
        setToast(msg);
        setToastType(type);
        setTimeout(() => setToast(""), 3000);
    };

    const fetchDetails = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const [eventRes, photosRes] = await Promise.all([
                eventService.getEventById(id),
                photoService.getEventPhotos(id)
            ]);
            if (eventRes.success) setEvent(eventRes.data);
            if (photosRes.success) setPhotos(photosRes.data);
        } catch (error) {
            console.error("Failed to fetch event details", error);
            showToast("Failed to load event details", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const [selectedPhotos, setSelectedPhotos] = useState([]);

    const togglePhotoSelect = (photoId) => {
        setSelectedPhotos(prev =>
            prev.includes(photoId)
                ? prev.filter(p => p !== photoId)
                : [...prev, photoId]
        );
    };

    const handleSelectAll = () => {
        setSelectedPhotos(photos.map(p => p._id));
    };

    const handleDeselectAll = () => {
        setSelectedPhotos([]);
    };

    const handleDeleteSelected = async () => {
        try {
            await Promise.all(selectedPhotos.map(photoId => photoService.deletePhoto(photoId)));
            setPhotos(prev => prev.filter(p => !selectedPhotos.includes(p._id)));
            setSelectedPhotos([]);
            showToast(`Deleted ${selectedPhotos.length} photo(s)`);
        } catch (error) {
            console.error("Failed to delete photos", error);
            showToast("Failed to delete selected photos", "error");
        }
    };

    const handleDownloadSelected = () => {
        showToast(`Downloading ${selectedPhotos.length} high-resolution photos...`, "success");
    };

    const handleSetCover = async (photoId) => {
        try {
            const photo = photos.find(p => p._id === photoId);
            if (!photo) return;
            const res = await eventService.updateEvent(id, { coverImage: photo.photoUrl });
            if (res?.success) {
                setEvent(prev => ({ ...prev, coverImage: photo.photoUrl }));
                showToast("Photo successfully set as event cover!", "success");
            }
        } catch (error) {
            console.error("Failed to set cover photo", error);
            showToast("Failed to update cover photo", "error");
        }
    };

    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setPhotosLoading(true);
        const formData = new FormData();
        formData.append("eventId", id);
        files.forEach(file => {
            formData.append("photos", file);
        });

        try {
            const res = await photoService.uploadPhotos(formData);
            if (res.success) {
                setPhotos(prev => [...res.data, ...prev]);
                const eventRes = await eventService.getEventById(id);
                if (eventRes.success) setEvent(eventRes.data);
                showToast(`Uploaded ${res.data.length} photo(s)`);
            }
        } catch (error) {
            console.error("Failed to upload photos", error);
            showToast("Failed to upload photos", "error");
        } finally {
            setPhotosLoading(false);
            e.target.value = null;
        }
    };

    const handleTogglePasswordLock = async () => {
        const next = !event.passwordLock;
        setEvent(prev => ({ ...prev, passwordLock: next }));
        try {
            const res = await eventService.updateEvent(id, { passwordLock: next });
            if (!res?.success) throw new Error("Update failed");
        } catch (error) {
            console.error("Failed to update password lock", error);
            setEvent(prev => ({ ...prev, passwordLock: !next }));
            showToast("Failed to update password lock", "error");
        }
    };

    const handleToggleWatermark = async () => {
        const next = !event.watermark;
        setEvent(prev => ({ ...prev, watermark: next }));
        try {
            const res = await eventService.updateEvent(id, { watermark: next });
            if (!res?.success) throw new Error("Update failed");
        } catch (error) {
            console.error("Failed to update watermark", error);
            setEvent(prev => ({ ...prev, watermark: !next }));
            showToast("Failed to update watermark setting", "error");
        }
    };

    const handleStatusChange = async (newStatus) => {
        if (newStatus === event.status || statusUpdating) return;
        const previousStatus = event.status;
        setStatusUpdating(true);
        setEvent(prev => ({ ...prev, status: newStatus })); // optimistic
        try {
            const res = await eventService.changeEventStatus(id, newStatus);
            if (!res?.success) throw new Error(res?.message || "Failed to update status");
            setEvent(prev => ({ ...prev, ...res.data }));
            showToast(`Status changed to "${newStatus}"`);
        } catch (error) {
            console.error("Failed to update event status", error);
            setEvent(prev => ({ ...prev, status: previousStatus })); // revert
            showToast(error.response?.data?.message || "Failed to update event status", "error");
        } finally {
            setStatusUpdating(false);
        }
    };

    let badgeColor = "bg-slate-100 text-slate-600";
    if (event.status === "Live") badgeColor = "bg-emerald-100 text-emerald-700";
    if (event.status === "Pending") badgeColor = "bg-amber-100 text-amber-700";
    if (event.status === "Completed") badgeColor = "bg-purple-100 text-purple-700";

    const tabs = ["Overview", "Photos", "Sharing", "Face AI"];

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 mx-auto">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                <div>
                    <button
                        onClick={() => navigate('/events')}
                        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-rose-500 transition-colors mb-4 cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Events
                    </button>

                    <div className="flex items-center gap-3">
                        <h2 className="text-3xl font-extrabold text-slate-800">{event.eventName}</h2>
                    </div>
                    <div className="text-slate-500 mt-2 flex items-center flex-wrap gap-4 text-sm">
                        <span className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            {event.eventDate ? new Date(event.eventDate).toLocaleDateString() : ""}
                        </span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {event.location}</span>

                        <div className="relative inline-flex items-center">
                            <select
                                value={event.status || "Pending"}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                disabled={statusUpdating}
                                className={`appearance-none pl-3 pr-7 py-1 rounded-full text-xs font-semibold cursor-pointer outline-none border-none disabled:opacity-60 disabled:cursor-not-allowed ${badgeColor}`}
                            >
                                {ALLOWED_STATUSES.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                            {statusUpdating && (
                                <Loader2 className="w-3 h-3 animate-spin absolute right-2 pointer-events-none" />
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        multiple
                        accept="image/*"
                        className="hidden"
                    />
                    <button
                        onClick={handleUploadClick}
                        disabled={photosLoading}
                        className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-rose-500/10 cursor-pointer whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <Upload className="w-4 h-4" />
                        <span>{photosLoading ? 'Uploading...' : 'Upload Media'}</span>
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-6 border-b border-rose-100/30 mb-8 overflow-x-auto custom-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-4 px-2 text-sm font-semibold transition-colors relative whitespace-nowrap cursor-pointer ${activeTab === tab ? "text-rose-500 font-bold" : "text-slate-500 hover:text-slate-700"
                            }`}
                    >
                        {tab}
                        {activeTab === tab && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-amber-400 to-rose-500 rounded-t-full"></div>
                        )}
                    </button>
                ))}
            </div>

            <div className="mt-8">
                {activeTab === "Overview" && <Overview event={event} photos={photos} id={id} />}
                {activeTab === "Photos" && (
                    <Photos
                        photos={photos}
                        selectedPhotos={selectedPhotos}
                        togglePhotoSelect={togglePhotoSelect}
                        handleSelectAll={handleSelectAll}
                        handleDeselectAll={handleDeselectAll}
                        handleDeleteSelected={handleDeleteSelected}
                        handleDownloadSelected={handleDownloadSelected}
                        handleSetCover={handleSetCover}
                        showToast={showToast}
                    />
                )}

                {activeTab === "Sharing" && (
                    <Sharing
                        event={event}
                        showToast={showToast}
                        onTogglePasswordLock={handleTogglePasswordLock}
                        onToggleWatermark={handleToggleWatermark}
                    />
                )}
                {activeTab === "Face AI" && <FaceAI event={event} photos={photos} />}
            </div>

            {toast && (
                <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-[slideUp_0.3s_ease-out] ${toastType === 'error' ? 'bg-red-500 text-white' : 'bg-slate-800 text-white'}`}>
                    <span className="text-sm font-semibold">{toast}</span>
                </div>
            )}
        </div>
    );
};

export default StudioEventDetails;