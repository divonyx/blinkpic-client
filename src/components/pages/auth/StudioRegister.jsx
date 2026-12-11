import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Camera, Eye, EyeOff, Sparkles, Shield, Zap, CheckCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { registerStudio, clearStudioErrors } from "../../redux/slices/studioAuthSlice";

const StudioRegister = () => {
  const [formData, setFormData] = useState({
    studioName: "",
    fullName: "",
    email: "",
    password: "",
    phoneNumber: "",
    address: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("success");
  const [fieldErrors, setFieldErrors] = useState({});

  const showToast = (msg, type = "success") => {
    setToast(msg);
    setToastType(type);
    setTimeout(() => setToast(""), 3000);
  };

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, message } = useSelector((state) => state.studioAuth);

  useEffect(() => {
    return () => {
      dispatch(clearStudioErrors());
    };
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (fieldErrors[e.target.name]) {
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.studioName.trim()) errors.studioName = "Studio name is required";
    if (!formData.fullName.trim()) errors.fullName = "Full name is required";
    if (!formData.email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Enter a valid email address";
    }
    if (!formData.phoneNumber.trim()) errors.phoneNumber = "Phone number is required";
    if (!formData.password.trim()) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    return errors;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    const result = await dispatch(registerStudio(formData));
    if (registerStudio.fulfilled.match(result)) {
      showToast("Registration successful. Please wait for admin approval.", "success");
      setTimeout(() => navigate("/login"), 2000);
    } else {
      showToast(result.payload || "Failed to register", "error");
    }
  };

  const features = [
    { icon: Zap, text: "Instant face-matched delivery" },
    { icon: Shield, text: "Secure, private guest galleries" },
    { icon: Camera, text: "Supports 50,000+ photos per event" },
  ];

  return (
    <div className="flex min-h-screen w-full relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border z-50 animate-bounce ${toastType === "error" ? "bg-red-600 border-red-700" : "bg-slate-900 border-slate-800"}`}>
          <CheckCircle className={toastType === "error" ? "text-white" : "text-emerald-400"} size={20} />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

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
          <h2 className="text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-5">
            Deliver photos like magic.
          </h2>

          <p className="text-[15px] leading-relaxed max-w-md" style={{ color: "rgba(255,255,255,0.5)" }}>
            Join BlinkPic and transform how you deliver photos. Create an account to get started.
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
      <div className="w-full md:w-1/2 relative flex items-center justify-center p-6 sm:p-10 bg-slate-50 overflow-y-auto">
        {/* Dot pattern */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(244,63,94,0.07) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="w-full max-w-lg relative py-8">
          {/* Card */}
          <div
            className="bg-white rounded-3xl p-8 sm:p-10 border"
            style={{
              boxShadow: "0 4px 6px rgba(0,0,0,0.04), 0 24px 80px rgba(244,63,94,0.08)",
              borderColor: "rgba(244,63,94,0.1)",
            }}
          >
            {/* Heading */}
            <div className="mb-8">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1">Create an account</h1>
              <p className="text-sm text-slate-400">Join BlinkPic as a Studio Partner</p>
            </div>

            {error && <div className="mb-4 text-sm font-semibold text-rose-500 bg-rose-50 p-3 rounded-lg border border-rose-100">{error}</div>}
            {message && <div className="mb-4 text-sm font-semibold text-green-500 bg-green-50 p-3 rounded-lg border border-green-100">{message}</div>}

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Studio Name
                  </label>
                  <input
                    type="text"
                    name="studioName"
                    value={formData.studioName}
                    onChange={handleChange}
                    placeholder="e.g. Dream Capture"
                    className={`w-full px-4 py-2.5 text-sm text-slate-800 bg-slate-50 border rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:ring-2 border-slate-200 focus:border-rose-500 focus:ring-rose-500/20`}
                  />
                  {fieldErrors.studioName && (
                    <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.studioName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`w-full px-4 py-2.5 text-sm text-slate-800 bg-slate-50 border rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:ring-2 border-slate-200 focus:border-rose-500 focus:ring-rose-500/20`}
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.fullName}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="studio@blinkpic.com"
                  className={`w-full px-4 py-2.5 text-sm text-slate-800 bg-slate-50 border rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:ring-2 border-slate-200 focus:border-rose-500 focus:ring-rose-500/20`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className={`w-full px-4 py-2.5 text-sm text-slate-800 bg-slate-50 border rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:ring-2 border-slate-200 focus:border-rose-500 focus:ring-rose-500/20`}
                />
                {fieldErrors.phoneNumber && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.phoneNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 Studio Street, City"
                  className="w-full px-4 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`w-full px-4 py-2.5 pr-12 text-sm text-slate-800 bg-slate-50 border rounded-xl outline-none transition-all duration-200 placeholder-slate-300 focus:bg-white focus:ring-2 border-slate-200 focus:border-rose-500 focus:ring-rose-500/20`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none p-0 flex items-center cursor-pointer"
                  >
                    {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 mt-6 rounded-xl font-bold text-white text-sm tracking-wide transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-80 disabled:cursor-not-allowed cursor-pointer border-none"
                style={{
                  background: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)",
                  boxShadow: "0 8px 24px rgba(244,63,94,0.35)",
                }}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    <Camera size={15} />
                    Register Studio
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-500 font-medium">
                Already have an account?{" "}
                <Link to="/login" className="text-rose-500 hover:text-rose-600 font-bold transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioRegister;