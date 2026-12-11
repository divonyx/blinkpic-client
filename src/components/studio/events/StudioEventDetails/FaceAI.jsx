import { CheckCircle, Clock, Activity, AlertCircle } from 'lucide-react';

const formatBytes = (bytes) => {
    if (!bytes || bytes <= 0) return "0 MB";
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
    return `${mb.toFixed(2)} MB`;
};

const FaceAI = ({ event = {}, photos = [] }) => {
    const totalPhotos = photos.length;
    const processedPhotos = photos.filter(p => p.isProcessed);
    const pendingPhotos = photos.filter(p => !p.isProcessed);
    const processedCount = processedPhotos.length;
    const pendingCount = pendingPhotos.length;
    const pipelinePct = totalPhotos > 0 ? Math.round((processedCount / totalPhotos) * 100) : 0;
    const facesDetected = photos.reduce((sum, p) => sum + (p.faceEmbeddings ? p.faceEmbeddings.length : 0), 0);
    const activities = event.activities || [];

    return (
        <div className="space-y-6">

            <div className="xl:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">AI Processing Pipeline</h3>
                            <p className="text-xs text-slate-500">Status of automated workflow</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-rose-50/10 rounded-2xl border border-rose-100/20">
                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Uploaded</p>
                            <p className="text-xl font-extrabold text-slate-800">{totalPhotos}</p>
                        </div>
                        <div className="p-4 bg-rose-50/10 rounded-2xl border border-rose-100/20">
                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Processed</p>
                            <p className="text-xl font-extrabold text-slate-800">{processedCount}</p>
                        </div>
                        <div className="p-4 bg-rose-50/15 rounded-2xl border border-rose-100/30 relative overflow-hidden">
                            <p className="text-xs text-rose-500 font-semibold uppercase tracking-wider mb-1">Faces Found</p>
                            <p className="text-xl font-extrabold text-rose-500">{facesDetected}</p>
                            <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-amber-400 to-rose-500" style={{ width: `${pipelinePct}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Live Activity */}
                <div className="bg-white rounded-3xl border border-rose-100/30 shadow-sm overflow-hidden flex flex-col hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <div className="p-5 border-b border-rose-100/30 bg-rose-50/10 flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-rose-500" />
                            Activity Feed
                        </h3>
                        {activities.length > 0 && (
                            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Active
                            </span>
                        )}
                    </div>
                    {activities.length === 0 ? (
                        <div className="p-8 text-center text-sm text-slate-400 font-medium">
                            No activity yet. Guest searches will appear here once the gallery goes live.
                        </div>
                    ) : (
                        <div className="divide-y divide-rose-100/20">
                            {activities.map((act, idx) => (
                                <div key={act._id || idx} className="p-4 hover:bg-rose-50/20 transition-all duration-300 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${act.status === 'failed'
                                            ? 'bg-red-50 border-red-100'
                                            : 'bg-emerald-50 border-emerald-100'
                                            }`}>
                                            <CheckCircle className={`w-4 h-4 ${act.status === 'failed' ? 'text-red-600' : 'text-emerald-600'}`} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800">{act.name || act.title || 'Search'}</p>
                                            <p className="text-xs text-slate-500">{act.description || ''}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                                        {act.createdAt ? new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-6">
                {/* Pending Photos card */}
                <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5">
                            <AlertCircle className="w-4.5 h-4.5 text-amber-500" />
                            Pending Processing ({pendingCount})
                        </h3>
                    </div>
                    <p className="text-xs text-slate-500 mb-5">Photos not yet indexed for Face AI search.</p>

                    {pendingCount === 0 ? (
                        <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4" /> All photos processed
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar">
                            {pendingPhotos.map((photo) => (
                                <div key={photo._id} className="flex items-center justify-between p-2 border border-rose-100/20 rounded-xl bg-rose-50/5">
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 truncate">
                                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                        {photo.photoUrl?.split('/').pop()}
                                    </span>
                                    <span className="text-[10px] font-bold text-slate-400 shrink-0 ml-2">{formatBytes(photo.size)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FaceAI;