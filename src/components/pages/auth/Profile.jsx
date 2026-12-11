import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { User, Mail, Key, Phone, MapPin, CheckCircle, Eye, EyeOff } from 'lucide-react';
import adminProfileService from '../../redux/services/adminServices/adminProfileService';
import { updateAdminData } from '../../redux/slices/adminAuthSlice';

const Profile = () => {
    const dispatch = useDispatch();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");
    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 3000);
    };

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        address: '',
        role: 'Super Admin',
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [showOldPw, setShowOldPw] = useState(false);
    const [showNewPw, setShowNewPw] = useState(false);
    const [showConfirmPw, setShowConfirmPw] = useState(false);

    const [errors, setErrors] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const fetchProfile = async () => {
        try {
            const res = await adminProfileService.getProfile();
            if (res.data) {
                setFormData({
                    fullName: res.data.fullName || '',
                    email: res.data.email || '',
                    phoneNumber: res.data.phoneNumber || '',
                    address: res.data.address || '',
                    role: 'Super Admin'
                });
            }
        } catch (error) {
            showToast("Failed to fetch profile");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await adminProfileService.updateProfile({
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber,
                address: formData.address
            });
            setIsEditing(false);
            showToast("Profile updated successfully!");
            dispatch(updateAdminData(res.data));
        } catch (error) {
            showToast(error.response?.data?.message || "Failed to update profile");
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

        if (Object.keys(newErrors).length) return;

        try {
            await adminProfileService.updatePassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });

            showToast("Password updated successfully!");

            setPasswordData({
                oldPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setErrors({});
        } catch (error) {
            showToast(error.response?.data?.message || "Failed to update password");
        }
    };

    if (loading) {
        return (
            <div className="p-10 flex justify-center items-center h-full">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 mx-auto space-y-8 animate-fadeIn">
            {toast && (
                <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-800 z-50 animate-bounce">
                    <CheckCircle className="text-emerald-400" size={20} />
                    <span className="text-sm font-semibold">{toast}</span>
                </div>
            )}

            <div>
                <h2 className="text-3xl font-bold text-slate-900">Admin Profile</h2>
                <p className="text-sm text-slate-500 mt-1">Manage your personal information and security settings.</p>
            </div>

            {/* Personal Information */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">Personal Information</h3>
                </div>

                <div className="p-4 md:p-6">
                    <form onSubmit={handleSaveProfile} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                    <User className="w-4 h-4 text-slate-400" /> Full Name
                                </label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:text-slate-500 disabled:opacity-70 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-slate-400" /> Email Address
                                </label>
                                <input
                                    type="email"
                                    disabled={true}
                                    value={formData.email}
                                    className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm disabled:text-slate-500 disabled:opacity-70 cursor-not-allowed transition-all"
                                />
                                <p className="text-[10px] text-slate-400 mt-1 pl-1">Email address cannot be changed.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-slate-400" /> Phone Number
                                </label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={formData.phoneNumber}
                                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:text-slate-500 disabled:opacity-70 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-slate-400" /> Address
                                </label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:text-slate-500 disabled:opacity-70 transition-all"
                                />
                            </div>

                        </div>

                        <div className="pt-4 border-t border-slate-100 flex gap-4 flex justify-end">
                            {!isEditing ? (
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
                                >
                                    Edit Profile
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsEditing(false);
                                            fetchProfile();
                                        }}
                                        className="px-6 py-2.5 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
                                    >
                                        Save Changes
                                    </button>
                                </>
                            )}
                        </div>
                    </form>
                </div>

            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <Key className="w-5 h-5 text-slate-400" />
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">Security</h3>
                        <p className="text-sm text-slate-500 mt-1">Update your password.</p>
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    <form onSubmit={handleChangePassword} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Old Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showOldPw ? "text" : "password"}
                                        value={passwordData.oldPassword}
                                        onChange={(e) => {
                                            setPasswordData({
                                                ...passwordData,
                                                oldPassword: e.target.value
                                            });

                                            setErrors({
                                                ...errors,
                                                oldPassword: ""
                                            });
                                        }}
                                        className={`w-full px-4 py-2.5 pr-11 rounded-xl text-sm bg-slate-50 border transition-all border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOldPw(!showOldPw)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showOldPw ? <Eye size={18} /> : <EyeOff size={18} />}
                                    </button>
                                </div>
                                {errors.oldPassword && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errors.oldPassword}
                                    </p>
                                )}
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
                                        className={`w-full px-4 py-2.5 pr-11 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none transition-all border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowNewPw(!showNewPw)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showNewPw ? <Eye size={18} /> : <EyeOff size={18} />}
                                    </button>
                                </div>

                                {errors.newPassword && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.newPassword}
                                    </p>
                                )}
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
                                        className={`w-full px-4 py-2.5 pr-11 bg-slate-50 border rounded-xl text-sm focus:bg-white focus:outline-none transition-all border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPw(!showConfirmPw)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showConfirmPw ? <Eye size={18} /> : <EyeOff size={18} />}
                                    </button>
                                </div>

                                {errors.confirmPassword && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.confirmPassword}
                                    </p>
                                )}
                            </div>

                        </div>

                        <div className="pt-4 border-t border-slate-100 flex justify-end">
                            <button
                                type="submit"
                                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
                            >
                                Change Password
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;