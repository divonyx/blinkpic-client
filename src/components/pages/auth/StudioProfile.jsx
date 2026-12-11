import React, { useState, useRef, useEffect } from 'react';
import { Building2, Mail, Phone, MapPin, Key, Camera, CheckCircle, CreditCard, Eye, EyeOff } from 'lucide-react';
import studioProfileService from '../../redux/services/studioServices/studioProfileService';
import { useDispatch } from 'react-redux';
import { updateStudioData } from '../../redux/slices/studioAuthSlice';

const StudioProfile = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [showOldPw, setShowOldPw] = useState(false);
    const [showNewPw, setShowNewPw] = useState(false);
    const [showConfirmPw, setShowConfirmPw] = useState(false);
    const [formData, setFormData] = useState({
        studioName: 'Pixel Studio',
        ownerName: 'John Smith',
        email: 'john@pixelstudio.com',
        phone: '+1 234 567 890',
        address: '123 Photography Lane, Creative District',
        plan: 'Pro Plan',
        storageUsed: '6.4 TB',
        storageTotal: '10 TB'
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [toast, setToast] = useState("");
    const [toastType, setToastType] = useState("success");

    const showToast = (msg, type = "success") => {
        setToast(msg);
        setToastType(type);
        setTimeout(() => setToast(""), 3000);
    };

    const dispatch = useDispatch();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await studioProfileService.getProfile();
                if (res.success) {
                    const data = res.data;
                    setFormData(prev => ({
                        ...prev,
                        studioName: data.studioName || '',
                        ownerName: data.fullName || '',
                        email: data.email || '',
                        phone: data.phoneNumber || '',
                        address: data.address || '',
                        plan: data.subscriptionPlan || 'None',
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
            }
        };
        fetchProfile();
    }, []);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                studioName: formData.studioName,
                email: formData.email,
                fullName: formData.ownerName,
                phoneNumber: formData.phone,
                address: formData.address
            };
            const res = await studioProfileService.updateProfile(payload);
            if (res.success) {
                dispatch(updateStudioData(res.data));
                setIsEditing(false);
                showToast("Profile updated successfully", "success");
            }
        } catch (error) {
            showToast(error.response?.data?.message || "Failed to update profile", "error");
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        const newErrors = {};

        if (!passwordData.oldPassword.trim()) {
            newErrors.oldPassword = "Old password is required";
        }

        if (!passwordData.newPassword.trim()) {
            newErrors.newPassword = "New password is required";
        }

        if (!passwordData.confirmPassword.trim()) {
            newErrors.confirmPassword = "Confirm password is required";
        }

        if (
            passwordData.newPassword &&
            passwordData.confirmPassword &&
            passwordData.newPassword !== passwordData.confirmPassword
        ) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) return;

        try {
            const res = await studioProfileService.updatePassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword,
            });

            if (res.success) {
                showToast("Password updated successfully", "success");

                setPasswordData({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });

                setErrors({});
            }
        } catch (error) {
            showToast(
                error.response?.data?.message || "Failed to change password",
                "error"
            );
        }
    };

    return (
        <div className="p-4 md:p-8 mx-auto">
            {toast && (
                <div className={`fixed bottom-5 right-5 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border z-50 animate-bounce ${toastType === "error" ? "bg-red-600 border-red-700" : "bg-slate-900 border-slate-800"}`}>
                    <CheckCircle className={toastType === "error" ? "text-white" : "text-emerald-400"} size={20} />
                    <span className="text-sm font-semibold">{toast}</span>
                </div>
            )}

            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900">Studio Profile</h2>
                <p className="text-sm text-slate-500 mt-1">Manage your studio details, billing, and settings.</p>
            </div>

            <div className="grid grid-cols-1 gap-8">

                <div className="lg:col-span-3 space-y-6">

                    {/* Studio Information */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-4 sm:p-6 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900">Studio Details</h3>
                            <p className="text-sm text-slate-500 mt-1">Update your studio's public and contact information.</p>
                        </div>

                        <div className="p-4 sm:p-6">
                            <form onSubmit={handleSaveProfile} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                            Studio Name
                                        </label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={formData.studioName}
                                            onChange={(e) => setFormData({ ...formData, studioName: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:text-slate-500 disabled:bg-slate-100 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                            Owner Name
                                        </label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={formData.ownerName}
                                            onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:text-slate-500 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            disabled={!isEditing}
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:text-slate-500 disabled:bg-slate-100 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                            Phone Number
                                        </label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:text-slate-500 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                            Address
                                        </label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:text-slate-500 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex gap-4 flex justify-end">
                                    {!isEditing ? (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(true)}
                                            className="px-6 py-2.5 text-white text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer hover:-translate-y-0.5"
                                            style={{ background: 'linear-gradient(135deg, #fb923c, #f43f5e)', boxShadow: '0 4px 14px rgba(244,63,94,0.3)' }}
                                        >
                                            Edit Details
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setIsEditing(false)}
                                                className="px-6 py-2.5 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-6 py-2.5 text-white text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer hover:-translate-y-0.5"
                                                style={{ background: 'linear-gradient(135deg, #fb923c, #f43f5e)', boxShadow: '0 4px 14px rgba(244,63,94,0.3)' }}
                                            >
                                                Save Changes
                                            </button>
                                        </>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Security */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-4 sm:p-6 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900">Security</h3>
                            <p className="text-sm text-slate-500 mt-1">Update your password.</p>
                        </div>

                        <div className="p-4 sm:p-6">
                            <form onSubmit={handleChangePassword} className="space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                            Old Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showOldPw ? "text" : "password"}
                                                value={passwordData.oldPassword}
                                                onChange={(e) => {
                                                    setPasswordData({
                                                        ...passwordData,
                                                        oldPassword: e.target.value,
                                                    });
                                                    setErrors({
                                                        ...errors,
                                                        oldPassword: "",
                                                    });
                                                }}
                                                className={`w-full px-4 py-2.5 pr-11 rounded-xl text-sm transition-all border-slate-200 focus:border-rose-500 focus:ring-rose-500/20bg-slate-50 border`}
                                            />
                                            {errors.oldPassword && (
                                                <p className="text-red-500 text-xs mt-1">
                                                    {errors.oldPassword}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setShowOldPw(!showOldPw)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0 bg-transparent border-none cursor-pointer flex items-center"
                                            >
                                                {showOldPw ? <Eye size={16} /> : <EyeOff size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showNewPw ? "text" : "password"}
                                                value={passwordData.newPassword}
                                                onChange={(e) => {
                                                    setPasswordData({
                                                        ...passwordData,
                                                        newPassword: e.target.value,
                                                    });
                                                    setErrors({
                                                        ...errors,
                                                        newPassword: "",
                                                    });
                                                }}
                                                className={`w-full px-4 py-2.5 pr-11 rounded-xl text-sm transition-all border-slate-200 focus:border-rose-500 focus:ring-rose-500/20bg-slate-50 border`}
                                            />
                                            {errors.newPassword && (
                                                <p className="text-red-500 text-xs mt-1">
                                                    {errors.newPassword}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPw(!showNewPw)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0 bg-transparent border-none cursor-pointer flex items-center"
                                            >
                                                {showNewPw ? <Eye size={16} /> : <EyeOff size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Confirm Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPw ? "text" : "password"}
                                                value={passwordData.confirmPassword}
                                                onChange={(e) => {
                                                    setPasswordData({
                                                        ...passwordData,
                                                        confirmPassword: e.target.value,
                                                    });
                                                    setErrors({
                                                        ...errors,
                                                        confirmPassword: "",
                                                    });
                                                }}
                                                className={`w-full px-4 py-2.5 pr-11 rounded-xl text-sm transition-all border-slate-200 focus:border-rose-500 focus:ring-rose-500/20 bg-slate-50 border`}
                                            />
                                            {errors.confirmPassword && (
                                                <p className="text-red-500 text-xs mt-1">
                                                    {errors.confirmPassword}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPw(!showConfirmPw)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0 bg-transparent border-none cursor-pointer flex items-center"
                                            >
                                                {showConfirmPw ? <Eye size={16} /> : <EyeOff size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex justify-end">
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 text-white text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer hover:-translate-y-0.5"
                                        style={{ background: 'linear-gradient(135deg, #fb923c, #f43f5e)', boxShadow: '0 4px 14px rgba(244,63,94,0.3)' }}
                                    >
                                        Change Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default StudioProfile;