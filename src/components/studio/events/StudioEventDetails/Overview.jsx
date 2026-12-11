import { Calendar, MapPin, Image as ImageIcon, Brain, Users, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../../../../config/api';

const formatBytes = (bytes) => {
    if (!bytes || bytes <= 0) return "0 MB";
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
    return `${mb.toFixed(2)} MB`;
};

const Overview = ({ event, photos = [], id }) => {
    const navigate = useNavigate();

    const totalStorageBytes = photos.reduce((sum, p) => sum + (p.size || 0), 0);
    const processedCount = photos.filter(p => p.isProcessed).length;
    const totalPhotos = photos.length;
    const faceAiReadyPct = totalPhotos > 0 ? Math.round((processedCount / totalPhotos) * 100) : 0;

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div className="xl:col-span-2 space-y-6">
                <div className="relative rounded-3xl overflow-hidden shadow-sm border border-rose-100/20 group h-64 md:h-72">
                    <img
                        src={event?.coverImage ? `${BASE_URL}${event.coverImage}` : "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1200&auto=format&fit=crop"}
                        alt={event?.eventName || "Event Cover"}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent flex flex-col justify-end p-6 md:p-8">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500 text-white shadow-sm">
                                {event?.status}
                            </span>
                            {/* <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/15 text-white backdrop-blur-md">
                                {event?.galleryMode ? `${event.galleryMode.toLowerCase()} mode` : "mixed mode"}
                            </span> */}
                        </div>
                        <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
                            {event?.eventName}
                        </h2>
                        <p className="text-white/80 text-sm mt-1.5 flex items-center gap-4">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4 text-rose-400" />
                                {event?.eventDate ? new Date(event.eventDate).toLocaleDateString() : ""}
                            </span>
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-amber-400" /> {event?.location}</span>
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <ImageIcon className="w-4 h-4 text-rose-500" /> Photos & Storage
                        </h3>
                        <p className="text-2xl font-extrabold text-slate-800">{event?.photoCount ?? totalPhotos} Uploaded</p>
                        <p className="text-xs text-slate-500 mt-1">Using {formatBytes(totalStorageBytes)} of storage</p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <Brain className="w-4 h-4 text-amber-500" /> Face AI Index
                        </h3>
                        <p className="text-2xl font-extrabold text-slate-800">{faceAiReadyPct}% Ready</p>
                        <p className={`text-xs font-semibold mt-1 ${faceAiReadyPct === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {processedCount} of {totalPhotos} photos indexed
                        </p>
                    </div>

                    {/* <div className="bg-white p-5 rounded-2xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-pink-500" /> Visitor Traffic
                        </h3>
                        <p className="text-2xl font-extrabold text-slate-800">{event?.guests ?? 0} Guests</p>
                        <p className="text-xs text-slate-500 mt-1">{event?.views ?? 0} views &amp; {event?.downloads ?? 0} downloads</p>
                    </div> */}

                    {/* <div className="bg-white p-5 rounded-2xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <Shield className="w-4 h-4 text-blue-500" /> Gallery Protection
                        </h3>
                        <p className="text-2xl font-extrabold text-slate-800">
                            {event?.passwordLock ? "PIN Protected" : "Open Access"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {event?.watermark ? "Watermark applied to previews" : "No watermark applied"}
                        </p>
                    </div> */}
                </div>
            </div>

            <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Linked Client</h3>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 border border-rose-100/40 flex items-center justify-center font-extrabold text-lg shrink-0">
                            {event?.clientName?.charAt(0) || "?"}
                        </div>
                        <div className="min-w-0">
                            <p className="text-base font-extrabold text-slate-800 truncate">{event?.clientName || "Loading..."}</p>
                            <p className="text-xs text-slate-500 truncate">{event?.clientEmail || ""}</p>
                        </div>
                    </div>
                    <div className="space-y-2.5 pt-3.5 border-t border-rose-100/20 text-xs font-medium text-slate-600">
                        <div className="flex justify-between">
                            <span>Phone Number:</span>
                            <span className="text-slate-800 font-bold">{event?.clientPhoneNo || "N/A"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Access Permission:</span>
                            <span className="text-emerald-600 font-bold">Owner View & Select</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Gallery Status</h3>
                    <div className="space-y-3.5 text-xs font-medium text-slate-600">
                        <div className="flex justify-between items-center">
                            <span>Face Recognition:</span>
                            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${faceAiReadyPct === 100
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                : 'bg-amber-50 text-amber-700 border-amber-100'
                                }`}>
                                {faceAiReadyPct === 100 ? "Enabled" : "Processing"}
                            </span>
                        </div>
                        {/* <div className="flex justify-between items-center">
                            <span>Pin Lock Protection:</span>
                            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${event?.passwordLock
                                ? 'bg-amber-50 text-amber-700 border-amber-100'
                                : 'bg-slate-50 text-slate-500 border-slate-200'
                                }`}>
                                {event?.passwordLock ? "Lock Active" : "No Lock"}
                            </span>
                        </div> */}
                        <div className="flex justify-between items-center">
                            <span>Expiry:</span>
                            <span className="text-slate-800 font-bold">{event?.galleryExpiry || 'N/A'}</span>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate(`/events/edit/${event._id || id}`)}
                        className="w-full mt-5 py-2.5 bg-gradient-to-r from-amber-400 to-rose-500 text-white rounded-xl text-xs font-bold hover:from-amber-500 hover:to-rose-600 transition-colors shadow-md shadow-rose-500/10 cursor-pointer"
                    >
                        Edit Settings
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Overview;