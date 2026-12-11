import React, { useState } from 'react';
import {
    Bell, Image, HardDrive, Trash2, RefreshCw, Archive
} from 'lucide-react';
import DataTable from '../../ui/DataTable';

const StudioSetting = () => {
    const [activeTab, setActiveTab] = useState("notifications");

    const [notifications, setNotifications] = useState({
        inApp: { upload: true, access: true, proofing: true, storage: true, payment: true, ticket: true },
        email: { upload: true, access: false, proofing: true, storage: true, payment: true, ticket: true },
        sms: { storage: true, payment: true },
        weeklyReport: true,
        deliveryDay: "Monday"
    });

    const [galleryDefaults, setGalleryDefaults] = useState({
        visibilityMode: "Mixed",
        guestAccess: "OTP Required",
        faceAiEnabled: true,
        confidenceThreshold: 75,
        downloadPermission: "Registered only",
        watermarkDownloads: true,
        galleryExpiry: "60"
    });

    const [autoArchive, setAutoArchive] = useState({ enabled: true, months: "6" });
    const [activeEvents, setActiveEvents] = useState([
        {
            id: 1,
            name: "John & Jane Wedding",
            photos: 4120, storage: "12.4 GB",
            status: "Live",
            lastActive: "2026-06-30"
        },
        {
            id: 2, name: "TechCorp Summit 2026",
            photos: 2840, storage: "8.6 GB",
            status: "Live",
            lastActive: "2026-06-29"
        },
        {
            id: 3,
            name: "Sarah's 30th Birthday",
            photos: 850,
            storage: "2.1 GB",
            status: "Ended",
            lastActive: "2026-06-25"
        },
        {
            id: 4,
            name: "Autumn Portraits Session",
            photos: 620,
            storage: "1.8 GB",
            status: "Live",
            lastActive: "2026-06-30"
        }
    ]);

    const [archivedEvents, setArchivedEvents] = useState([
        {
            id: 101,
            name: "Summer Gala 2025",
            dateArchived: "2026-01-15",
            size: "6.2 GB"
        },
        {
            id: 102,
            name: "Corporate Launch V2",
            dateArchived: "2025-11-04",
            size: "4.8 GB"
        }
    ]);

    const archiveActiveEvent = (id) => {
        const target = activeEvents.find(e => e.id === id);
        if (target) {
            setArchivedEvents([...archivedEvents, { id: Date.now(), name: target.name, dateArchived: new Date().toISOString().split('T')[0], size: target.storage }]);
            setActiveEvents(activeEvents.filter(e => e.id !== id));
        }
    };

    const restoreArchivedEvent = (id) => {
        const target = archivedEvents.find(e => e.id === id);
        if (target) {
            setActiveEvents([
                ...activeEvents,
                {
                    id: Date.now(),
                    name: target.name,
                    photos: 1200,
                    storage: target.size,
                    status: "Draft",
                    lastActive: new Date().toISOString().split('T')[0]
                }]);
            setArchivedEvents(archivedEvents.filter(e => e.id !== id));
        }
    };

    const deleteArchivedEvent = (id) => {
        setArchivedEvents(archivedEvents.filter(e => e.id !== id));
    };

    const activeColumns = [
        {
            header: "Event Name",
            accessor: "name",
            render: (row) => <span className="font-bold text-slate-800">{row.name}</span>
        },
        {
            header: "Photos",
            accessor: "photos",
            render: (row) => row.photos.toLocaleString()
        },
        {
            header: "Size",
            accessor: "storage",
            align: "right"
        },
        {
            header: "Status",
            accessor: "status",
            render: (row) => <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-100 text-[10px] font-extrabold uppercase tracking-wider">{row.status}</span>
        },
        {
            header: "Archive",
            accessor: "id",
            align: "right",
            render: (row) => (
                <button
                    onClick={() => archiveActiveEvent(row.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50/50 rounded-lg transition-colors cursor-pointer"
                    title="Archive event to cold storage"
                >
                    <Archive className="w-4 h-4" />
                </button>
            )
        }
    ];

    const archivedColumns = [
        {
            header: "Archived Event",
            accessor: "name",
            render: (row) => <span className="font-bold text-slate-600">{row.name}</span>
        },
        {
            header: "Date Archived",
            accessor: "dateArchived"
        },
        {
            header: "Storage Size",
            accessor: "size",
            align: "right"
        },
        {
            header: "Actions",
            accessor: "id",
            align: "right",
            render: (row) => (
                <div className="flex gap-2 justify-end">
                    <button
                        onClick={() => restoreArchivedEvent(row.id)}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/50 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                    >
                        <RefreshCw className="w-3 h-3" /> Restore
                    </button>
                    <button
                        onClick={() => deleteArchivedEvent(row.id)}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="p-8 mx-auto h-full flex flex-col">

            <div className="mb-8 shrink-0">
                <h2 className="text-3xl font-extrabold text-slate-800">Studio Settings</h2>
                <p className="text-sm text-slate-500 mt-1">Configure global identities, preferences, defaults, and clean up active storage.</p>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8 overflow-hidden items-start">

                <div className="bg-white p-3 rounded-3xl border border-rose-100/20 shadow-sm space-y-1">
                    {[
                        { id: "notifications", label: "Notifications", icon: Bell },
                        { id: "defaults", label: "Gallery Defaults", icon: Image },
                        { id: "storage", label: "Storage Management", icon: HardDrive }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${activeTab === tab.id
                                    ? "bg-gradient-to-r from-amber-400 to-rose-500 text-white shadow-md shadow-rose-500/10"
                                    : "text-slate-600 hover:bg-rose-50/10 hover:text-rose-500"
                                    }`}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="lg:col-span-3 h-full overflow-y-auto pb-8 pr-1 custom-scrollbar space-y-6">

                    {activeTab === "notifications" && (
                        <div className="bg-white p-6 rounded-3xl border border-rose-100/25 shadow-sm space-y-8 animate-fade-in-up">
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-100 pb-3">Notification Preferences</h3>
                                <p className="text-xs text-slate-400 mt-1">Specify how you want to be notified of critical studio triggers.</p>
                            </div>

                            <div className="space-y-6">
                                <div className="hidden sm:grid sm:grid-cols-[1fr_auto_auto] gap-8 border-b border-slate-100 pb-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                    <span>Trigger Event Description</span>
                                    <span className="text-center w-16">In-App</span>
                                    <span className="text-center w-16">Email</span>
                                </div>

                                {[
                                    { key: "upload", label: "Upload Completed & Face Processing Complete" },
                                    { key: "access", label: "New Guest Access Registered" },
                                    { key: "proofing", label: "Client Started/Submitted Photo Proofing" },
                                    { key: "storage", label: "Active disk storage reaches 80% / 95%" },
                                    { key: "payment", label: "Subscription billing payment success / failed alert" },
                                    { key: "ticket", label: "Support ticket response reply received" }
                                ].map((row) => (
                                    <div key={row.key} className="flex flex-col sm:grid sm:grid-cols-[1fr_auto_auto] sm:gap-8 gap-3 sm:items-center py-4 sm:py-2 border-b border-slate-50 last:border-0">
                                        <span className="text-xs font-semibold text-slate-600">{row.label}</span>
                                        <div className="flex items-center gap-6 sm:gap-8">
                                            <div className="flex items-center gap-2 sm:w-16 sm:justify-center">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase sm:hidden w-12">In-App</span>
                                                <button
                                                    onClick={() => setNotifications({
                                                        ...notifications,
                                                        inApp: { ...notifications.inApp, [row.key]: !notifications.inApp[row.key] }
                                                    })}
                                                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${notifications.inApp[row.key] ? 'bg-rose-500' : 'bg-slate-200'
                                                        }`}
                                                >
                                                    <span className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all ${notifications.inApp[row.key] ? 'left-5' : 'left-0.75'
                                                        }`} />
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-2 sm:w-16 sm:justify-center">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase sm:hidden w-12">Email</span>
                                                <button
                                                    onClick={() => setNotifications({
                                                        ...notifications,
                                                        email: { ...notifications.email, [row.key]: !notifications.email[row.key] }
                                                    })}
                                                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer shrink-0 ${notifications.email[row.key] ? 'bg-rose-500' : 'bg-slate-200'
                                                        }`}
                                                >
                                                    <span className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all ${notifications.email[row.key] ? 'left-5' : 'left-0.75'
                                                        }`} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                                <div className="space-y-4">
                                    <h4 className="text-xs font-extrabold text-slate-800">SMS Notification Triggers</h4>

                                    <div className="space-y-3">
                                        <label className="flex items-center gap-3 text-xs text-slate-600 font-semibold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notifications.sms.storage}
                                                onChange={(e) => setNotifications({
                                                    ...notifications,
                                                    sms: { ...notifications.sms, storage: e.target.checked }
                                                })}
                                                className="w-4 h-4 rounded border-slate-300 text-rose-500 focus:ring-rose-500 cursor-pointer"
                                            />
                                            <span>SMS alert on Storage Warnings (recommended)</span>
                                        </label>
                                        <label className="flex items-center gap-3 text-xs text-slate-600 font-semibold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notifications.sms.payment}
                                                onChange={(e) => setNotifications({
                                                    ...notifications,
                                                    sms: { ...notifications.sms, payment: e.target.checked }
                                                })}
                                                className="w-4 h-4 rounded border-slate-300 text-rose-500 focus:ring-rose-500 cursor-pointer"
                                            />
                                            <span>SMS alert on Billing Payment Failure</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-extrabold text-slate-800">Weekly Summary Reports</h4>

                                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                                        <div>
                                            <span className="text-xs font-bold text-slate-700">Receive Weekly Summary PDF</span>
                                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Dispatched to your profile contact address.</p>
                                        </div>
                                        <button
                                            onClick={() => setNotifications({ ...notifications, weeklyReport: !notifications.weeklyReport })}
                                            className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${notifications.weeklyReport ? 'bg-rose-500' : 'bg-slate-200'
                                                }`}
                                        >
                                            <span className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all ${notifications.weeklyReport ? 'left-5' : 'left-0.75'
                                                }`} />
                                        </button>
                                    </div>

                                    {notifications.weeklyReport && (
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase">Dispatch Summary on</label>
                                            <select
                                                value={notifications.deliveryDay}
                                                onChange={(e) => setNotifications({ ...notifications, deliveryDay: e.target.value })}
                                                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-300 cursor-pointer"
                                            >
                                                {["Monday", "Wednesday", "Friday", "Sunday"].map(day => (
                                                    <option
                                                        key={day}
                                                        value={day}
                                                    >{day} Morning</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer">
                                Save Notification Preferences
                            </button>
                        </div>
                    )}

                    {/* 3. GALLERY DEFAULTS TAB */}
                    {activeTab === "defaults" && (
                        <div className="bg-white p-6 rounded-3xl border border-rose-100/25 shadow-sm space-y-8 animate-fade-in-up">
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-100 pb-3">Gallery Pre-fill Defaults</h3>
                                <p className="text-xs text-slate-400 mt-1">Preset rules pre-loaded automatically when launching any new event folder.</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Default Visibility Mode</label>
                                    <select
                                        value={galleryDefaults.visibilityMode}
                                        onChange={(e) => setGalleryDefaults({
                                            ...galleryDefaults,
                                            visibilityMode: e.target.value
                                        })}
                                        className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-300 cursor-pointer"
                                    >
                                        <option value="Face Search Only">Face Search Only (Selfie upload required)</option>
                                        <option value="Full Gallery">Full Gallery (Open directory)</option>
                                        <option value="Mixed">Mixed (Selfie upload + browse full gallery)</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Default Guest Registration</label>
                                    <select
                                        value={galleryDefaults.guestAccess}
                                        onChange={(e) => setGalleryDefaults({
                                            ...galleryDefaults,
                                            guestAccess: e.target.value
                                        })}
                                        className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-300 cursor-pointer"
                                    >
                                        <option value="Open">Open Access (No credentials required)</option>
                                        <option value="OTP Required">OTP Authentication Required</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Default Download Authority</label>
                                    <select
                                        value={galleryDefaults.downloadPermission}
                                        onChange={(e) => setGalleryDefaults({
                                            ...galleryDefaults,
                                            downloadPermission: e.target.value
                                        })}
                                        className="w-full  px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-300 cursor-pointer"
                                    >
                                        <option value="All">All Guests (Unlimited downloads)</option>
                                        <option value="Registered only">Registered Guests Only</option>
                                        <option value="Disabled">Disabled (View only)</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Default Gallery Expiration</label>
                                    <select
                                        value={galleryDefaults.galleryExpiry}
                                        onChange={(e) => setGalleryDefaults({
                                            ...galleryDefaults,
                                            galleryExpiry: e.target.value
                                        })}
                                        className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-300 cursor-pointer"
                                    >
                                        <option value="none">No Auto Expiration</option>
                                        <option value="30">30 Days after creation</option>
                                        <option value="60">60 Days after creation</option>
                                        <option value="90">90 Days after creation</option>
                                    </select>
                                </div>
                            </div>

                            {/* Face AI Defaults */}
                            <div className="pt-6 border-t border-slate-100 space-y-6">
                                <h4 className="text-xs font-extrabold text-slate-800">Face Recognition Settings</h4>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                                        <div>
                                            <span className="text-xs font-bold text-slate-700">Face Search Enabled</span>
                                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Activate recognition engine on events.</p>
                                        </div>
                                        <button
                                            onClick={() => setGalleryDefaults({ ...galleryDefaults, faceAiEnabled: !galleryDefaults.faceAiEnabled })}
                                            className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${galleryDefaults.faceAiEnabled ? 'bg-rose-500' : 'bg-slate-200'
                                                }`}
                                        >
                                            <span className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all ${galleryDefaults.faceAiEnabled ? 'left-5' : 'left-0.75'
                                                }`} />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                                        <div>
                                            <span className="text-xs font-bold text-slate-700">Apply Watermarks on Downloads</span>
                                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Default template apply watermarks.</p>
                                        </div>
                                        <button
                                            onClick={() => setGalleryDefaults({ ...galleryDefaults, watermarkDownloads: !galleryDefaults.watermarkDownloads })}
                                            className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${galleryDefaults.watermarkDownloads ? 'bg-rose-500' : 'bg-slate-200'
                                                }`}
                                        >
                                            <span className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all ${galleryDefaults.watermarkDownloads ? 'left-5' : 'left-0.75'
                                                }`} />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4 bg-rose-50/20 border border-rose-100/20 rounded-2xl space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="font-extrabold text-rose-600">Default Confidence Threshold</span>
                                        <span className="px-2 py-0.5 bg-rose-500 text-white rounded text-[10px] font-black">{galleryDefaults.confidenceThreshold}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="60"
                                        max="90"
                                        value={galleryDefaults.confidenceThreshold}
                                        onChange={(e) => setGalleryDefaults({
                                            ...galleryDefaults,
                                            confidenceThreshold: parseInt(e.target.value)
                                        })}
                                        className="w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-rose-500"
                                    />
                                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                        Higher threshold delivers fewer matches but higher accuracy. Lower threshold will return more photos, but might contain false positives.
                                    </p>
                                </div>
                            </div>

                            <button className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer">
                                Save Gallery Defaults
                            </button>
                        </div>
                    )}

                    {/* 4. STORAGE TAB */}
                    {activeTab === "storage" && (
                        <div className="space-y-6 animate-fade-in-up">

                            {/* Storage Overview Progress */}
                            <div className="bg-white p-6 rounded-3xl border border-rose-100/25 shadow-sm space-y-6">
                                <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-100 pb-3">Storage Allocation Status</h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                                    <div className="space-y-1 col-span-2">
                                        <div className="flex justify-between text-xs font-bold text-slate-600">
                                            <span>Current Disk Storage Quota</span>
                                            <span>24.9 GB / 50 GB Limit</span>
                                        </div>
                                        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50 flex">
                                            <div className="bg-rose-500 h-full" style={{ width: '45%' }} title="Primary Event Photos" />
                                            <div className="bg-amber-400 h-full" style={{ width: '10%' }} title="Faces Thumbnails" />
                                        </div>
                                        <div className="flex items-center gap-4 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-rose-500"></div> Event Photos (22.4 GB)</div>
                                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-amber-400"></div> face crops (2.5 GB)</div>
                                        </div>
                                    </div>

                                    <div className="bg-rose-50/30 border border-rose-100/30 rounded-2xl p-4 text-center shrink-0">
                                        <h4 className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Available Quota</h4>
                                        <h5 className="text-2xl font-black text-slate-800 mt-1">25.1 GB</h5>
                                        <p className="text-[10px] text-slate-400 font-semibold mt-1">50.2% Remaining</p>
                                    </div>
                                </div>
                            </div>

                            {/* Auto Archive Policy */}
                            <div className="bg-white p-6 rounded-3xl border border-rose-100/25 shadow-sm space-y-6">
                                <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-100 pb-3">Auto-Archive Configuration</h3>

                                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                                    <div>
                                        <span className="text-xs font-bold text-slate-700">Auto-Archive Old Events</span>
                                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Move folders to cold storage automatically to release disk quota.</p>
                                    </div>
                                    <button
                                        onClick={() => setAutoArchive({ ...autoArchive, enabled: !autoArchive.enabled })}
                                        className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${autoArchive.enabled ? 'bg-rose-500' : 'bg-slate-200'
                                            }`}
                                    >
                                        <span className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.75 transition-all ${autoArchive.enabled ? 'left-5' : 'left-0.75'
                                            }`} />
                                    </button>
                                </div>

                                {autoArchive.enabled && (
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Archive folders older than</label>
                                        <select
                                            value={autoArchive.months}
                                            onChange={(e) => setAutoArchive({ ...autoArchive, months: e.target.value })}
                                            className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-300 cursor-pointer"
                                        >
                                            <option value="3">3 Months after creation</option>
                                            <option value="6">6 Months after creation</option>
                                            <option value="12">12 Months after creation</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Active Events Space Table */}
                            <div className="bg-white p-6 rounded-3xl border border-rose-100/25 shadow-sm">
                                <div className="mb-4">
                                    <h3 className="text-base font-extrabold text-slate-800">Active Event Allocations</h3>
                                    <p className="text-xs text-slate-400 mt-0.5">Archive live event files to release disk quota.</p>
                                </div>

                                <div className="bg-white rounded-2xl border border-rose-100/20 shadow-sm overflow-hidden">
                                    <DataTable
                                        columns={activeColumns}
                                        data={activeEvents}
                                        variant="rose"
                                    />
                                </div>
                            </div>

                            {/* Cold Archived Section */}
                            {archivedEvents.length > 0 && (
                                <div className="bg-white p-6 rounded-3xl border border-rose-100/25 shadow-sm">
                                    <div className="mb-4">
                                        <h3 className="text-base font-extrabold text-slate-800">Cold Storage Archives</h3>
                                        <p className="text-xs text-slate-400 mt-0.5">Archived event photos. Guests cannot view these folders until restored.</p>
                                    </div>

                                    <div className="bg-white rounded-2xl border border-rose-100/20 shadow-sm overflow-hidden">
                                        <DataTable
                                            columns={archivedColumns}
                                            data={archivedEvents}
                                            variant="rose"
                                        />
                                    </div>
                                </div>
                            )}

                        </div>
                    )}

                </div>
            </div>

        </div>
    );
};

export default StudioSetting;