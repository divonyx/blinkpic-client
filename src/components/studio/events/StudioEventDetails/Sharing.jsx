import { Share2, Mail, QrCode, Download, Calendar } from 'lucide-react';

const Sharing = ({ event, showToast, onTogglePasswordLock, onToggleWatermark }) => {
    const galleryLink = event?.eventLink || "";

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div className="xl:col-span-2 space-y-6">

                <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="font-extrabold text-slate-800 text-base mb-2">Live Public Gallery Link</h3>
                    <p className="text-slate-500 text-xs mb-6">Send this link to guests or clients so they can browse, download, and search using Face AI.</p>

                    <div className="flex flex-col sm:flex-row gap-3 mb-6 bg-rose-50/20 p-2 rounded-2xl border border-rose-100/40">
                        <input
                            type="text"
                            readOnly
                            value={galleryLink}
                            className="flex-1 px-4 py-3 bg-transparent text-slate-700 outline-none font-bold text-sm"
                        />
                        <button
                            onClick={() => {
                                if (!galleryLink) return;
                                navigator.clipboard.writeText(galleryLink);
                                showToast("Gallery link copied to clipboard!");
                            }}
                            disabled={!galleryLink}
                            className="px-6 py-3 bg-gradient-to-r from-amber-400 to-rose-500 text-white font-bold text-xs rounded-xl hover:from-amber-500 hover:to-rose-600 transition-colors shadow-md shadow-rose-500/10 cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            Copy Web Link
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button className="flex items-center justify-center gap-2 py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/50 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm">
                            <Share2 className="w-4 h-4" /> Share via WhatsApp
                        </button>
                        <button className="flex items-center justify-center gap-2 py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/50 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm">
                            <Mail className="w-4 h-4" /> Share via Email Invites
                        </button>
                    </div>
                </div>

                {/* <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300 flex flex-col md:flex-row items-center gap-6">
                    <div className="p-4 bg-rose-50/20 border border-rose-100/40 rounded-2xl shrink-0">
                        <div className="w-28 h-28 bg-white border border-rose-100/80 rounded-xl flex items-center justify-center relative shadow-sm">
                            <QrCode className="w-20 h-20 text-slate-800" />
                            <div className="absolute w-6 h-6 rounded bg-rose-500 flex items-center justify-center text-[8px] font-bold text-white shadow">BP</div>
                        </div>
                    </div>
                    <div className="space-y-2 text-center md:text-left flex-1">
                        <h4 className="font-extrabold text-slate-800 text-base">Printable Event QR Sign</h4>
                        <p className="text-xs text-slate-500">Download a custom QR code standee template. Place it at the wedding stage or reception desk so guests can scan, snap a selfie, and instantly receive their matched photos!</p>
                        <button
                            onClick={() => showToast("Downloading print-ready QR Code signage package (PDF/PNG)...")}
                            className="mt-3 px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50/40 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                        >
                            <Download className="w-3.5 h-3.5" /> Download Sign Package
                        </button>
                    </div>
                </div> */}

            </div>

            <div className="space-y-6">

                {/* <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="font-extrabold text-slate-800 text-sm mb-4">Gallery Protection</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div>
                                <p className="text-xs font-bold text-slate-800">Password Lock</p>
                                <p className="text-[10px] text-slate-500">Require PIN to download original quality</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={!!event?.passwordLock}
                                    onChange={onTogglePasswordLock}
                                />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div>
                                <p className="text-xs font-bold text-slate-800">Watermark Prints</p>
                                <p className="text-[10px] text-slate-500">Apply visual logo overlay on previews</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={!!event?.watermark}
                                    onChange={onToggleWatermark}
                                />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                            </label>
                        </div>
                    </div>
                </div> */}

                <div className="bg-white p-6 rounded-3xl border border-rose-100/30 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="font-extrabold text-slate-800 text-sm mb-2">Storage & Lifecycle</h3>
                    <p className="text-slate-500 text-[11px] mb-4">Track remaining hosting period for this event gallery.</p>
                    <div className="p-4 bg-amber-50/20 border border-amber-100 rounded-2xl flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-800">{event?.galleryExpiry || "N/A"}</p>
                            <p className="text-[10px] text-slate-500">Hosting period for this gallery</p>
                        </div>
                    </div>
                    {/* <button className="w-full mt-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer">
                        Extend Hosting Plan
                    </button> */}
                </div>

            </div>
        </div>
    );
};

export default Sharing;