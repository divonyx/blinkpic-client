import { CheckCircle, XCircle, Download, Trash, Star } from 'lucide-react';
import { BASE_URL } from '../../../../config/api';

const Photos = ({
    photos,
    selectedPhotos,
    togglePhotoSelect,
    handleSelectAll,
    handleDeselectAll,
    handleDeleteSelected,
    handleDownloadSelected,
    handleSetCover,
    showToast
}) => {
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-rose-50/10 p-4 border border-rose-100/30 rounded-2xl">
                <div className="flex items-center gap-3">
                    {selectedPhotos.length > 0 ? (
                        <button
                            onClick={handleDeselectAll}
                            className="flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-wider cursor-pointer"
                        >
                            <XCircle className="w-4.5 h-4.5" />
                            Clear Selection ({selectedPhotos.length})
                        </button>
                    ) : (
                        <button
                            onClick={handleSelectAll}
                            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-500 transition-colors uppercase tracking-wider cursor-pointer"
                        >
                            <CheckCircle className="w-4.5 h-4.5" />
                            Select All
                        </button>
                    )}
                    <span className="text-xs text-slate-400 font-semibold">•</span>
                    <span className="text-xs text-slate-500 font-semibold">{photos.length} total photos</span>
                </div>

                {selectedPhotos.length > 0 && (
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleDownloadSelected}
                            className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download ({selectedPhotos.length})</span>
                        </button>
                        <button
                            onClick={handleDeleteSelected}
                            className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                            <Trash className="w-3.5 h-3.5" />
                            <span>Delete ({selectedPhotos.length})</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {photos.map((photo, index) => {
                    const isSelected = selectedPhotos.includes(photo._id);
                    const fullUrl = photo.photoUrl ? `${BASE_URL}${photo.photoUrl}` : "";
                    return (
                        <div
                            key={photo._id || index}
                            onClick={() => togglePhotoSelect(photo._id)}
                            className={`aspect-square rounded-2xl overflow-hidden bg-slate-50 group relative border transition-all duration-300 hover:shadow-md cursor-pointer ${isSelected
                                ? 'border-rose-400 ring-2 ring-rose-500/20 shadow-md'
                                : 'border-rose-100/20'
                                }`}
                        >
                            <img
                                src={fullUrl}
                                alt={`Event photo ${index + 1}`}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                            />

                            <div className={`absolute top-3 left-3 p-1 rounded-lg backdrop-blur-md transition-all duration-300 ${isSelected
                                ? 'bg-rose-500 text-white opacity-100'
                                : 'bg-slate-900/40 text-white opacity-0 group-hover:opacity-100 hover:bg-slate-900/60'
                                }`}>
                                {isSelected ? (
                                    <CheckCircle className="w-4 h-4" />
                                ) : (
                                    <div className="w-4 h-4 border-2 border-white rounded-md"></div>
                                )}
                            </div>

                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end gap-2">
                                {/* <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        showToast("Downloading high-resolution copy...");
                                    }}
                                    className="p-2 bg-white rounded-full text-slate-700 hover:text-blue-500 transition-colors shadow-sm"
                                    title="Download High-Res"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                </button> */}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Photos;