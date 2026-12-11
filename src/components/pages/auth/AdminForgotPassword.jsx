import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";

const AdminForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email) return;
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setSubmitted(true);
        }, 1200);
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-50 font-sans select-none">

            <div className="w-full max-w-md relative">
                <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/60 shadow-xl">

                    {!submitted ? (
                        <>
                            <Link
                                to="/admin/login"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors mb-7 group"
                            >
                                <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
                                Back to Login
                            </Link>

                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-indigo-50 border border-indigo-100 shadow-sm">
                                <Mail size={24} className="text-indigo-600" />
                            </div>

                            <div className="mb-7">
                                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1">Forgot password?</h1>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    No worries! Enter your email and we'll send you a recovery link.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="admin@blinkpic.com"
                                        required
                                        className="w-full px-4 py-3 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl outline-none transition-all duration-200 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-sm font-medium"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white text-sm tracking-wide transition-all duration-200 disabled:opacity-85 hover:-translate-y-0.5 cursor-pointer border-none shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 bg-indigo-600 hover:bg-indigo-700 disabled:cursor-wait"
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                                            Sending link…
                                        </>
                                    ) : (
                                        <>
                                            <Mail size={15} />
                                            Send Reset Link
                                        </>
                                    )}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-indigo-50 border border-indigo-100 shadow-sm">
                                <CheckCircle size={30} className="text-indigo-600" />
                            </div>

                            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">Check your inbox!</h2>
                            <p className="text-sm text-slate-500 leading-relaxed mb-1">
                                We've sent a password reset link to
                            </p>
                            <p className="text-sm font-bold text-indigo-600 mb-7">{email}</p>

                            <div className="px-4 py-3.5 rounded-xl text-left mb-7 border border-indigo-100/50 bg-indigo-50/30">
                                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                                    Didn't receive it? Check your spam folder or{" "}
                                    <button
                                        onClick={() => setSubmitted(false)}
                                        className="text-indigo-600 font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
                                    >
                                        try again
                                    </button>
                                    .
                                </p>
                            </div>

                            <Link
                                to="/admin/login"
                                className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-white text-sm tracking-wide transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 bg-indigo-600 hover:bg-indigo-700"
                            >
                                <ArrowLeft size={15} />
                                Back to Login
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminForgotPassword;