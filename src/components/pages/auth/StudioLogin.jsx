import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Camera, Eye, EyeOff, Sparkles, Shield, Zap } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { loginStudio, clearStudioErrors } from "../../redux/slices/studioAuthSlice";

const StudioLogin = () => {
  const [email, setEmail] = useState("john12@gmail.com");
  const [password, setPassword] = useState("123456789");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.studioAuth);

  useEffect(() => {
    return () => {
      dispatch(clearStudioErrors());
    };
  }, [dispatch]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginStudio({ email, password }));
    if (loginStudio.fulfilled.match(result)) {
      navigate("/dashboard");
    }
  };

  const features = [
    { icon: Zap, text: "Instant face-matched delivery" },
    { icon: Shield, text: "Secure, private guest galleries" },
    { icon: Camera, text: "Supports 50,000+ photos per event" },
  ];

  return (
    <div className="flex min-h-screen w-full">

      <div
        className="hidden md:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0f0a1e 0%, #1a0a2e 40%, #2d0a3e 70%, #3d0a2e 100%)" }}
      >
        <div
          className="absolute -top-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(251,146,60,0.25) 0%, transparent 70%)" }}
        />
        <div
          className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(244,63,94,0.2) 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)" }}
        />

        {/* Grid overlay */}
        <div
          className="absolute pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: "linear-gradient(135deg, #fb923c, #f43f5e)",
                boxShadow: "0 8px 24px rgba(244,63,94,0.4)",
              }}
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
              <div className="text-[10px] uppercase tracking-[2px] -mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>
                Studio Panel
              </div>
            </div>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 mb-6 border"
            style={{ background: "rgba(251,146,60,0.15)", borderColor: "rgba(251,146,60,0.3)" }}
          >
            <Sparkles size={12} color="#fb923c" />
            <span className="text-[11px] font-semibold tracking-wide" style={{ color: "#fb923c" }}>
              AI-Powered Face Recognition
            </span>
          </div>

          <h2 className="text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-5">
            Deliver photos like magic.
          </h2>

          <p className="text-[15px] leading-relaxed max-w-md" style={{ color: "rgba(255,255,255,0.5)" }}>
            Guests upload their photo/selfie and instantly discover every photo they appear in. No more manual searches.
          </p>

          {/* Features */}
          <div className="mt-10 flex flex-col gap-4">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
                  style={{ background: "rgba(255,255,255,0.07)", borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <Icon size={14} color="#fb923c" />
                </div>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Quote */}
        <div className="relative z-10 pt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <p className="text-sm italic leading-relaxed" style={{ color: "rgba(255,255,255,0.35)" }}>
            "BlinkPic saved us 6+ hours after every wedding. Guests love it."
          </p>
          <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.25)" }}>— Rahul Mehta, Wedding Photographer</p>
        </div>
      </div>

      {/* ── Right Panel 50% ── */}
      <div className="w-full md:w-1/2 relative flex items-center justify-center p-6 sm:p-10 bg-slate-50">
        {/* Dot pattern */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(244,63,94,0.07) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="w-full max-w-lg relative">
          {/* Card */}
          <div
            className="bg-white rounded-3xl p-10 border"
            style={{
              boxShadow: "0 4px 6px rgba(0,0,0,0.04), 0 24px 80px rgba(244,63,94,0.08)",
              borderColor: "rgba(244,63,94,0.1)",
            }}
          >
            <div className="mb-8">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1">Welcome back 👋</h1>
              <p className="text-sm text-slate-400">Sign in to your studio dashboard</p>
            </div>

            {error && <div className="mb-4 text-sm font-semibold text-rose-500 bg-rose-50 p-3 rounded-lg border border-rose-100">{error}</div>}

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="studio@blinkpic.com"
                  className="w-full px-4 py-3 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer bg-transparent border-none p-0"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-12 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none p-0 flex items-center cursor-pointer"
                  >
                    {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white text-sm tracking-wide transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-80 disabled:cursor-not-allowed cursor-pointer border-none"
                style={{
                  background: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)",
                  boxShadow: "0 8px 24px rgba(244,63,94,0.35)",
                }}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <Camera size={15} />
                    Sign In to Studio
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-500 font-medium">
                Don't have an account?{" "}
                <Link to="/register" className="text-rose-500 hover:text-rose-600 font-bold transition-colors">
                  Create one now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioLogin;
