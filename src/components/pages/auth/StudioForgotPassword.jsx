import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Camera, Mail, ArrowLeft, CheckCircle, Sparkles } from "lucide-react";

const StudioForgotPassword = () => {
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

    const steps = [
        {
            step: "01",
            title: "Enter your email",
            desc: "Provide your registered studio email address"
        },
        {
            step: "02",
            title: "Check your inbox",
            desc: "We'll send a secure password reset link"
        },
        {
            step: "03",
            title: "Set new password",
            desc: "Create a strong new password for your account"
        },
    ];

    return (
        <div className="flex min-h-screen w-full">

            <div
                className="hidden md:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden"
                style={{ background: "linear-gradient(135deg, #0f0a1e 0%, #1a0a2e 40%, #2d0a3e 70%, #3d0a2e 100%)" }}
            >
                <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
                    style={{ background: "radial-gradient(circle, rgba(251,146,60,0.25) 0%, transparent 70%)" }} />
                <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full pointer-events-none"
                    style={{ background: "radial-gradient(circle, rgba(244,63,94,0.2) 0%, transparent 70%)" }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
                    style={{ background: "radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)" }} />

                <div className="absolute inset-0 pointer-events-none"
                    style={{
                        backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
                        backgroundSize: "40px 40px",
                    }} />

                <div className="relative z-10 flex items-center gap-3">
                    <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-[0_8px_24px_rgba(244,63,94,0.4)]"
                        style={{ background: "linear-gradient(135deg, #fb923c, #f43f5e)" }}
                    >
                        <Camera size={20} color="white" />
                    </div>
                    <div>
                        <span className="text-xl font-extrabold text-white tracking-tight">
                            Blink
                            <span style={{ background: "linear-gradient(90deg, #fb923c, #f43f5e)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                Pic
                            </span>
                        </span>
                        <div className="text-[10px] uppercase tracking-[2px] text-white/40 -mt-0.5">Studio Panel</div>
                    </div>
                </div>

                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 mb-6 bg-[rgba(251,146,60,0.15)] border border-[rgba(251,146,60,0.3)]">
                        <Sparkles size={12} color="#fb923c" />
                        <span className="text-[11px] font-semibold tracking-wide text-[#fb923c]">Account Recovery</span>
                    </div>

                    <h2 className="text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-5">
                        Reset your password
                    </h2>

                    <p className="text-[15px] leading-relaxed max-w-md text-white/50">
                        Enter the email address linked to your studio account and we'll send you a secure reset link.
                    </p>

                    <div className="mt-10 flex flex-col gap-5">
                        {steps.map(({ step, title, desc }) => (
                            <div key={step} className="flex items-start gap-4">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/10 bg-white/[0.07] text-xs font-bold text-[#fb923c]">
                                    {step}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">{title}</p>
                                    <p className="text-xs mt-0.5 text-white/45">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 pt-6 border-t border-white/[0.08]">
                    <p className="text-sm italic leading-relaxed text-white/35">
                        "BlinkPic saved us 6+ hours after every wedding. Guests love it."
                    </p>
                    <p className="text-xs mt-2 text-white/25">— Rahul Mehta, Wedding Photographer</p>
                </div>
            </div>

            <div className="w-full md:w-1/2 relative flex items-center justify-center p-6 sm:p-10 bg-slate-50">
                <div className="absolute inset-0 pointer-events-none"
                    style={{
                        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(244,63,94,0.07) 1px, transparent 0)",
                        backgroundSize: "28px 28px",
                    }} />

                <div className="w-full max-w-lg relative">
                    <div className="bg-white rounded-3xl p-10 border border-[rgba(244,63,94,0.1)] shadow-[0_4px_6px_rgba(0,0,0,0.04),0_24px_80px_rgba(244,63,94,0.08)]">

                        {!submitted ? (
                            <>
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-500 transition-colors mb-7"
                                >
                                    <ArrowLeft size={13} />
                                    Back to Login
                                </Link>

                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-[linear-gradient(135deg,rgba(251,146,60,0.12),rgba(244,63,94,0.12))] border border-[rgba(244,63,94,0.15)]">
                                    <Mail size={24} className="text-rose-500" />
                                </div>

                                <div className="mb-7">
                                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1">Forgot password?</h1>
                                    <p className="text-sm text-slate-400 leading-relaxed">
                                        No worries! Enter your email and we'll send you a reset link.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="studio@blinkpic.com"
                                            required
                                            className="w-full px-4 py-3 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white text-sm tracking-wide transition-all duration-200 disabled:opacity-80 hover:-translate-y-0.5 cursor-pointer border-none shadow-[0_8px_24px_rgba(244,63,94,0.35)]"
                                        style={{ background: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)" }}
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
                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-[linear-gradient(135deg,rgba(251,146,60,0.12),rgba(244,63,94,0.12))] border border-[rgba(244,63,94,0.15)]">
                                    <CheckCircle size={30} className="text-rose-500" />
                                </div>

                                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">Check your inbox!</h2>
                                <p className="text-sm text-slate-400 leading-relaxed mb-1">
                                    We've sent a password reset link to
                                </p>
                                <p className="text-sm font-bold text-rose-500 mb-7">{email}</p>

                                <div className="px-4 py-3 rounded-xl text-left mb-7 border border-[rgba(244,63,94,0.12)] bg-[linear-gradient(135deg,rgba(251,146,60,0.06),rgba(244,63,94,0.06))]">
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        Didn't receive it? Check your spam folder or{" "}
                                        <button
                                            onClick={() => setSubmitted(false)}
                                            className="text-rose-500 font-semibold hover:underline bg-transparent border-none p-0 cursor-pointer"
                                        >
                                            try again
                                        </button>
                                        .
                                    </p>
                                </div>

                                <Link
                                    to="/login"
                                    className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-white text-sm tracking-wide transition-all duration-200 hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(244,63,94,0.35)]"
                                    style={{ background: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)" }}
                                >
                                    <ArrowLeft size={15} />
                                    Back to Login
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudioForgotPassword;