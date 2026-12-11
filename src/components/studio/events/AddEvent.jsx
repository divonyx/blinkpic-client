import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, User, Mail, Check, Image as ImageIcon, Upload } from 'lucide-react';
import eventService from '../../redux/services/studioServices/eventService';
import { BASE_URL } from '../../../config/api';

const StudioAddEvent = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const fileInputRef = useRef(null);

    const [coverImage, setCoverImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [currentEvent, setCurrentEvent] = useState(null);
    const [errors, setErrors] = useState({});
    const [toast, setToast] = useState("");
    const [toastType, setToastType] = useState("success");

    const showToast = (msg, type = "success") => {
        setToast(msg);
        setToastType(type);
        setTimeout(() => setToast(""), 3000);
    };

    const [formData, setFormData] = useState({
        eventName: '',
        eventDate: '',
        location: '',
        clientName: '',
        clientEmail: '',
        clientPhoneNo: '',
        eventType: 'Wedding',
        galleryMode: 'Mixed',
        galleryExpiry: '6 Months',
        status: 'Live'
    });

    useEffect(() => {
        const fetchEvent = async () => {
            if (isEditMode) {
                try {
                    const res = await eventService.getEventById(id);
                    if (res.success) {
                        setCurrentEvent(res.data);
                    }
                } catch (error) {
                    console.error("Failed to fetch event", error);
                }
            }
        };
        fetchEvent();
    }, [id, isEditMode]);

    useEffect(() => {
        if (isEditMode && currentEvent) {
            setFormData({
                eventName: currentEvent.eventName || '',
                eventDate: currentEvent.eventDate ? currentEvent.eventDate.split('T')[0] : '',
                location: currentEvent.location || '',
                clientName: currentEvent.clientName || '',
                clientEmail: currentEvent.clientEmail || '',
                clientPhoneNo: currentEvent.clientPhoneNo || '',
                eventType: currentEvent.eventType || 'Wedding',
                galleryMode: currentEvent.galleryMode || 'Mixed',
                galleryExpiry: currentEvent.galleryExpiry || '6 Months',
                status: currentEvent.status || 'Live'
            });
            if (currentEvent.coverImage) {
                setPreviewUrl(`${BASE_URL}${currentEvent.coverImage}`);
            }
        }
    }, [currentEvent, isEditMode]);

    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: null });
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCoverImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        let validationErrors = {};
        if (!formData.eventName?.trim()) validationErrors.eventName = "Event Name is required";
        if (!formData.eventDate) validationErrors.eventDate = "Event Date is required";
        if (!formData.location?.trim()) validationErrors.location = "Location is required";
        if (!formData.clientName?.trim()) validationErrors.clientName = "Client Name is required";
        if (!formData.clientEmail?.trim()) validationErrors.clientEmail = "Client Email is required";
        if (!formData.clientPhoneNo?.trim()) validationErrors.clientPhoneNo = "Client Phone Number is required";

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });

        if (coverImage) {
            data.append("coverImage", coverImage);
        }

        try {
            if (isEditMode) {
                await eventService.updateEvent(id, data);
            } else {
                await eventService.createEvent(data);
            }
            navigate('/events');
        } catch (error) {
            showToast(error.response?.data?.message || "Failed to save event", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-8 mx-auto">
            <div className="mb-8">
                <button
                    onClick={() => navigate('/events')}
                    className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-rose-500 transition-colors mb-4 cursor-pointer"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Events
                </button>
                <h2 className="text-3xl font-extrabold text-slate-800">{isEditMode ? 'Edit Event' : 'Create Event'}</h2>
                <p className="text-slate-500 mt-1 text-sm">Configure event details and client settings.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8" noValidate>

                {/* 1. Basic Details */}
                <div className="bg-white rounded-2xl border border-rose-100/30 shadow-sm overflow-hidden p-3 md:p-8 hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-rose-100/30 pb-4">1. Basic Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Event Name</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Raj & Priya Wedding"
                                value={formData.eventName}
                                onChange={(e) => handleChange('eventName', e.target.value)}
                                className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-800 placeholder-slate-400`}
                            />
                            {errors.eventName && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.eventName}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Event Type</label>
                            <select
                                value={formData.eventType}
                                onChange={(e) => handleChange('eventType', e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all text-slate-800"
                            >
                                <option>Wedding</option>
                                <option>Corporate</option>
                                <option>Birthday</option>
                                <option>Portrait</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                Event Date
                            </label>
                            <input
                                type="date"
                                required
                                value={formData.eventDate}
                                onChange={(e) => handleChange('eventDate', e.target.value)}
                                className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-800`}
                            />
                            {errors.eventDate && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.eventDate}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                Location
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Mumbai, India"
                                value={formData.location}
                                onChange={(e) => handleChange('location', e.target.value)}
                                className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-800 placeholder-slate-400`}
                            />
                            {errors.location && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.location}</p>}
                        </div>
                    </div>

                    <div className="mt-6 border-t border-rose-100/30 pt-6">
                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                            Cover Image
                        </label>
                        <div className="flex items-center gap-6">
                            <div
                                className="w-40 h-24 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:border-rose-400 hover:bg-rose-50/30 transition-all overflow-hidden relative"
                                onClick={() => fileInputRef.current.click()}
                            >
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Cover Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <>
                                        <Upload className="w-6 h-6 text-slate-400 mb-1" />
                                        <span className="text-xs text-slate-500 font-medium">Upload Image</span>
                                    </>
                                )}
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <div className="flex-1">
                                {/* <p className="text-sm text-slate-500">This image will be used as the thumbnail for this event.</p> */}
                                {/* <p className="text-xs text-slate-400 mt-1">Recommended size: 1200 x 800px (JPG/PNG)</p> */}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Client Details */}
                <div className="bg-white rounded-2xl border border-rose-100/30 shadow-sm overflow-hidden p-3 md:p-8 hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <div className="mb-6 border-b border-rose-100/30 pb-4">
                        <h3 className="text-lg font-bold text-slate-800">2. Client Details</h3>
                        <p className="text-sm text-slate-500 mt-1">A client record will automatically be created and linked to this event.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                Client Name
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Client's Full Name"
                                value={formData.clientName}
                                onChange={(e) => handleChange('clientName', e.target.value)}
                                className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-800 placeholder-slate-400`}
                            />
                            {errors.clientName && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.clientName}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                Client Email
                            </label>
                            <input
                                type="email"
                                required
                                placeholder="client@example.com"
                                value={formData.clientEmail}
                                onChange={(e) => handleChange('clientEmail', e.target.value)}
                                className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-800 placeholder-slate-400`}
                            />
                            {errors.clientEmail && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.clientEmail}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                Client Phone No
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Client Phone No"
                                value={formData.clientPhoneNo}
                                onChange={(e) => handleChange('clientPhoneNo', e.target.value)}
                                className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-800 placeholder-slate-400`}
                            />
                            {errors.clientPhoneNo && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.clientPhoneNo}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Gallery Expiry</label>
                                <select
                                    value={formData.galleryExpiry}
                                    onChange={(e) => handleChange('galleryExpiry', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all text-slate-800"
                                >
                                    <option>Never Expire</option>
                                    <option>5 Days</option>
                                    <option>10 Days</option>
                                    <option>15 Days</option>
                                    <option>20 Days</option>
                                    <option>25 Days</option>
                                    <option>30 Days</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Gallery Settings */}
                {/* <div className="bg-white rounded-2xl border border-rose-100/30 shadow-sm overflow-hidden p-6 hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-rose-100/30 pb-4">3. Gallery Configuration</h3>

                    <div className="space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                                <ImageIcon className="w-4 h-4 text-rose-500" /> Gallery Mode
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {['Full Gallery', 'Face Search Only', 'Mixed'].map(mode => (
                                    <div
                                        key={mode}
                                        onClick={() => handleChange('galleryMode', mode)}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.galleryMode === mode ? 'border-rose-500 bg-rose-50/20 shadow-sm' : 'border-slate-200 hover:border-rose-200'}`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="font-semibold text-slate-800">{mode}</span>
                                            {formData.galleryMode === mode && <Check className="w-4 h-4 text-rose-500" />}
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            {mode === 'Full Gallery' && "Guests can browse all folders and photos."}
                                            {mode === 'Face Search Only' && "Guests must take a selfie to find their photos."}
                                            {mode === 'Mixed' && "Guests can browse freely and use face search."}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div> */}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-gradient-to-r from-amber-400 to-rose-500 text-white px-8 py-3 rounded-xl font-bold hover:from-amber-500 hover:to-rose-600 transition-colors shadow-md shadow-rose-500/10 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Event')}
                    </button>
                </div>
            </form>

            {toast && (
                <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-[slideUp_0.3s_ease-out] ${toastType === 'error' ? 'bg-red-500 text-white' : 'bg-slate-800 text-white'}`}>
                    <span className="text-sm font-semibold">{toast}</span>
                </div>
            )}
        </div>
    );
};

export default StudioAddEvent;