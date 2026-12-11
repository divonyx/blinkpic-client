import React, { useState, useEffect, useRef } from 'react';
import { Upload, Maximize2, Download, Trash2, Image as ImageIcon, Folder, ArrowLeft, Calendar, X, Loader2 } from 'lucide-react';
import eventService from "../../redux/services/studioServices/eventService";
import photoService from "../../redux/services/studioServices/photoService";
import dashboardService from "../../redux/services/studioServices/dashboardService";
import { BASE_URL } from "../../../config/api";

const categories = ['All', 'Wedding', 'Corporate', 'Birthday', 'Portrait', 'Other'];

const Gallery = () => {
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [fullscreenPhoto, setFullscreenPhoto] = useState(null);
    const [events, setEvents] = useState([]);
    const [loadingEvents, setLoadingEvents] = useState(true);
    const [eventPhotos, setEventPhotos] = useState([]);
    const [loadingPhotos, setLoadingPhotos] = useState(false);
    const [storageUsage, setStorageUsage] = useState(null);
    const fileInputRef = useRef(null);

    const [toast, setToast] = useState("");
    const [toastType, setToastType] = useState("success");

    const showToast = (msg, type = "success") => {
        setToast(msg);
        setToastType(type);
        setTimeout(() => setToast(""), 3000);
    };

    const handleDeletePhoto = async (photoId) => {
        try {
            const res = await photoService.deletePhoto(photoId);
            if (res.success) {
                setEventPhotos(prev => prev.filter(p => p._id !== photoId));
                setEvents(prevEvents => prevEvents.map(ev =>
                    ev._id === selectedEvent._id ? { ...ev, photoCount: Math.max(0, (ev.photoCount || 0) - 1) } : ev
                ));
                showToast("Photo deleted successfully", "success");
            }
        } catch (error) {
            console.error("Failed to delete photo", error);
            showToast("Failed to delete photo", "error");
        }
    };

    const handleDownloadPhoto = (photo) => {
        showToast("Downloading high-resolution photo...", "success");
        const link = document.createElement('a');
        link.href = `${BASE_URL}${photo.photoUrl}`;
        link.download = photo.originalName || "photo";
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0 || !selectedEvent) return;

        setLoadingPhotos(true);
        const formData = new FormData();
        formData.append("eventId", selectedEvent._id);
        files.forEach(file => {
            formData.append("photos", file);
        });

        try {
            const res = await photoService.uploadPhotos(formData);
            if (res.success) {
                setEventPhotos(prev => [...res.data, ...prev]);
                setEvents(prevEvents => prevEvents.map(ev =>
                    ev._id === selectedEvent._id ? { ...ev, photoCount: (ev.photoCount || 0) + res.data.length } : ev
                ));
            }
        } catch (error) {
            console.error("Failed to upload photos", error);
        } finally {
            setLoadingPhotos(false);
            if (fileInputRef.current) fileInputRef.current.value = null;
        }
    };

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await eventService.getAllEvents({ limit: 0 });
                if (res.success) setEvents(res.data);
            } catch (error) {
                console.error("Failed to fetch events", error);
            } finally {
                setLoadingEvents(false);
            }
        };
        fetchEvents();
    }, []);

    useEffect(() => {
        const fetchStorage = async () => {
            try {
                const res = await dashboardService.getDashboardData();
                if (res?.success) {
                    setStorageUsage(res.data.storageUsage);
                }
            } catch (error) {
                console.error("Failed to fetch storage usage", error);
            }
        };
        fetchStorage();
    }, []);

    useEffect(() => {
        if (selectedEvent) {
            const fetchPhotos = async () => {
                setLoadingPhotos(true);
                try {
                    const res = await photoService.getEventPhotos(selectedEvent._id);
                    if (res.success) setEventPhotos(res.data);
                } catch (error) {
                    console.error("Failed to fetch photos", error);
                } finally {
                    setLoadingPhotos(false);
                }
            };
            fetchPhotos();
        } else {
            setEventPhotos([]);
        }
    }, [selectedEvent]);

    const filteredEvents = events.filter(event => {
        const matchesCategory = activeCategory === 'All' || event.eventType === activeCategory;
        const matchesSearch = event.eventName?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const filteredPhotos = eventPhotos.filter(photo => {
        if (!searchQuery) return true;
        return photo.originalName?.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
        <div className="md:p-8 p-4 mx-auto h-full flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 shrink-0">
                <div>
                    {selectedEvent ? (
                        <div className="space-y-4">
                            <button
                                onClick={() => { setSelectedEvent(null); }}
                                className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Gallery Directories
                            </button>
                            <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
                                <Folder className="w-8 h-8 text-rose-500 fill-rose-500/10" />
                                {selectedEvent.eventName}
                            </h2>
                        </div>
                    ) : (
                        <div>
                            <h2 className="text-3xl font-extrabold text-slate-800">Studio Galleries</h2>
                            <p className="text-sm text-slate-500 mt-1">Manage and deliver {events.length} active client photo directories.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 shrink-0">
                {!selectedEvent ? (
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 custom-scrollbar">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${activeCategory === category
                                    ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-white shadow-md shadow-rose-500/10'
                                    : 'bg-white text-slate-600 border border-rose-100/30 hover:bg-rose-50/20'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-bold bg-rose-50/20 px-4 py-2 rounded-xl border border-rose-100/35">
                        <Calendar className="w-4 h-4 text-rose-500" /> Event Date: {new Date(selectedEvent.eventDate).toLocaleDateString()} &nbsp;|&nbsp; Tag: {selectedEvent.eventType}
                    </div>
                )}

                <div className="flex items-center gap-3 ml-auto w-full lg:w-auto">
                    {selectedEvent && (
                        <>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                multiple
                                accept="image/*"
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={loadingPhotos}
                                className="flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-500/10 cursor-pointer disabled:opacity-50"
                            >
                                <Upload className="w-3.5 h-3.5" /> {loadingPhotos ? 'Uploading...' : 'Upload Media'}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-up {
                    opacity: 0;
                    animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>

            {/* Grid Layouts */}
            {!selectedEvent ? (
                <div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-rose-50/10 p-5 border border-rose-100/80 rounded-2xl mb-8 animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                        <div className="flex items-center gap-3 border-r border-rose-200">
                            <div className="w-10 h-10 rounded-xl bg-white border border-rose-100/20 flex items-center justify-center text-rose-500 shadow-sm font-bold text-sm">
                                📂
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Folders</p>
                                <p className="text-sm font-extrabold text-slate-800">{events.length} Directories</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 border-r border-rose-200">
                            <div className="w-10 h-10 rounded-xl bg-white border border-rose-100/20 flex items-center justify-center text-amber-500 shadow-sm font-bold text-sm">
                                📸
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Images</p>
                                <p className="text-sm font-extrabold text-slate-800">{events.reduce((sum, ev) => sum + (ev.photoCount || 0), 0)} Photos</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l border-rose-100/20 pt-3 sm:pt-0 sm:pl-4">
                            <div className="w-10 h-10 rounded-xl bg-white border border-rose-100/20 flex items-center justify-center text-pink-500 shadow-sm font-bold text-sm">
                                💾
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cloud Storage</p>
                                <p className="text-sm font-extrabold text-slate-800">
                                    {(() => {
                                        const fmtBytes = (b) => {
                                            if (b >= 1024 * 1024 * 1024 * 1024) return (b / (1024 * 1024 * 1024 * 1024)).toFixed(2) + " TB";
                                            if (b >= 1024 * 1024 * 1024) return (b / (1024 * 1024 * 1024)).toFixed(2) + " GB";
                                            return (b / (1024 * 1024)).toFixed(2) + " MB";
                                        };
                                        const uPhotos = parseFloat(storageUsage?.usedPhotosTB ?? 0);
                                        const uThumbs = parseFloat(storageUsage?.usedThumbnailsTB ?? 0);
                                        const pLimit = parseFloat(storageUsage?.availableTB ?? 5.0);
                                        const uBytes = (uPhotos + uThumbs) * 1024 * 1024 * 1024 * 1024;
                                        const lBytes = pLimit * 1024 * 1024 * 1024 * 1024;
                                        return `${fmtBytes(uBytes)} / ${fmtBytes(lBytes)} Used`;
                                    })()}
                                </p>
                            </div>
                        </div>
                    </div>

                    {loadingEvents ? (
                        <div className="p-8 flex items-center justify-center min-h-[400px]">
                            <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
                        </div>
                    ) : filteredEvents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-8 custom-scrollbar">
                            {filteredEvents.map((event, index) => {
                                const isFeatured = index === 0 && searchQuery === '' && activeCategory === 'All';
                                const coverImageUrl = event.coverImage ? `${BASE_URL}${event.coverImage}` : "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?q=80&w=800&auto=format&fit=crop";

                                return (
                                    <div
                                        key={event._id}
                                        onClick={() => { setSelectedEvent(event); }}
                                        style={{ animationDelay: `${(index + 1) * 80}ms` }}
                                        className={`group relative bg-white rounded-3xl overflow-hidden shadow-sm border border-rose-100/30 flex flex-col cursor-pointer hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300 animate-fade-in-up ${isFeatured ? 'md:col-span-2 aspect-[21/9]' : 'aspect-[4/3]'
                                            }`}
                                    >
                                        <div className="relative flex-1 overflow-hidden bg-slate-50">
                                            <img
                                                src={coverImageUrl}
                                                alt={event.eventName}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                                                loading="lazy"
                                            />
                                            <div className="absolute top-4 left-4 flex items-center gap-1.5 text-white bg-slate-950/40 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/10 shadow-sm font-bold text-xs">
                                                <Folder className="w-3.5 h-3.5 text-rose-400 fill-rose-400/20" />
                                                <span>{event.photoCount || 0} Photos</span>
                                            </div>

                                            <div className="absolute top-4 right-4 bg-white/95 text-rose-600 border border-rose-100 px-3 py-1 rounded-xl text-[10px] font-bold shadow-sm backdrop-blur-md uppercase tracking-wider">
                                                {event.eventType}
                                            </div>
                                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent p-5 flex flex-col justify-end">
                                                <h4 className="font-extrabold text-white text-base md:text-lg truncate group-hover:text-rose-300 transition-colors">
                                                    {event.eventName}
                                                </h4>
                                                <div className="flex items-center gap-4 text-xs text-white/80 mt-1">
                                                    <span>{new Date(event.eventDate).toLocaleDateString()}</span>
                                                    <span>•</span>
                                                    <span>Pin Protected</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-rose-100/20 border-dashed">
                            <div className="w-16 h-16 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mb-4">
                                <Folder className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-1">No event directories found</h3>
                        </div>
                    )}
                </div>
            ) : (
                loadingPhotos ? (
                    <div className="p-8 flex items-center justify-center min-h-[400px]">
                        <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
                    </div>
                ) : filteredPhotos.length > 0 ? (
                    <div className="columns-2 sm:columns-4 md:columns-6 lg:columns-7 xl:columns-8 gap-0 overflow-y-auto pb-8 custom-scrollbar rounded-3xl overflow-hidden shadow-sm border border-rose-100/10">
                        {filteredPhotos.map((photo, index) => (
                            <div
                                key={photo._id}
                                style={{ animationDelay: `${index * 70}ms` }}
                                className="break-inside-avoid mb-0 group relative overflow-hidden flex flex-col hover:scale-[1.02] hover:z-10 hover:shadow-2xl transition-all duration-500 animate-fade-in-up"
                            >
                                <div className={`relative overflow-hidden bg-slate-50 ${photo.aspect || 'aspect-[4/3]'}`}>
                                    <img
                                        src={`${BASE_URL}${photo.photoUrl}`}
                                        alt={photo.originalName || "Photo"}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-101"
                                        loading="lazy"
                                    />

                                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                                        <button
                                            onClick={() => setFullscreenPhoto(photo)}
                                            className="p-2 bg-white/10 hover:bg-white text-white hover:text-rose-500 rounded-xl backdrop-blur-md border border-white/10 transition-all cursor-pointer"
                                            title="View Fullscreen"
                                        >
                                            <Maximize2 className="w-4.5 h-4.5" />
                                        </button>
                                        <button
                                            onClick={() => handleDownloadPhoto(photo)}
                                            className="p-2 bg-white/10 hover:bg-white text-white hover:text-rose-500 rounded-xl backdrop-blur-md border border-white/10 transition-all cursor-pointer"
                                            title="Download"
                                        >
                                            <Download className="w-4.5 h-4.5" />
                                        </button>
                                        <button
                                            onClick={() => handleDeletePhoto(photo._id)}
                                            className="p-2 bg-white/10 hover:bg-red-500 text-white rounded-xl backdrop-blur-md border border-white/10 transition-all cursor-pointer"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4.5 h-4.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-rose-100/20 border-dashed">
                        <div className="w-16 h-16 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mb-4">
                            <ImageIcon className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1">No media found</h3>
                    </div>
                )
            )}

            {fullscreenPhoto && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fade-in-up"
                    style={{ animationDuration: '0.3s' }}
                    onClick={() => setFullscreenPhoto(null)}
                >
                    <button
                        className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors cursor-pointer bg-white/10 hover:bg-white/20 p-2 rounded-full"
                        onClick={() => setFullscreenPhoto(null)}
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <img
                        src={`${BASE_URL}${fullscreenPhoto.photoUrl}`}
                        alt={fullscreenPhoto.originalName || "Photo"}
                        className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}

            {/* Toast Notification */}
            <div className={`fixed bottom-6 right-6 z-[100] transition-all duration-300 transform ${toast ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
                <div className={`px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 font-bold text-sm backdrop-blur-md border ${toastType === 'success' ? 'bg-emerald-500/90 text-white border-emerald-400/50' : 'bg-rose-500/90 text-white border-rose-400/50'}`}>
                    {toast}
                </div>
            </div>
        </div>
    );
};

export default Gallery;