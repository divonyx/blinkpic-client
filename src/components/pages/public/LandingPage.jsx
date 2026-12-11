import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Camera, Zap, Shield, UploadCloud, ChevronDown, ChevronUp, Check,
  ArrowRight, Sparkles, Users, Star, CheckCircle, Mail, Phone, MapPin,
  Send, Loader2, AlertCircle, ArrowUpRight,
} from "lucide-react";
import axios from "axios";
import { BASE_URL } from "../../../config/api";

const LandingPage = () => {
  const [demoPhase, setDemoPhase] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDemoPhase((prev) => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", studioName: "", address: "", message: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Please enter a valid email address";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.studioName.trim()) newErrors.studioName = "Studio name is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.message.trim()) newErrors.message = "Message is required";
    return newErrors;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setErrors({}); setIsSubmitting(true); setSubmitError("");
    try {
      const response = await axios.post(`${BASE_URL}/api/gallery/contact`, formData);
      if (response.data.success) {
        setSubmitSuccess(true);
        setFormData({ name: "", email: "", phone: "", studioName: "", address: "", message: "" });
      } else {
        setSubmitError(response.data.message || "Failed to send message. Please try again.");
      }
    } catch (error) {
      setSubmitError(error.response?.data?.message || "Failed to connect to the server. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const [faqs, setFaqs] = useState([
    { q: "How does the AI face recognition work?", a: "BlinkPic uses private, secure AI models to detect and index faces from the photos uploaded by the photographer. When a guest scans the event's QR code and uploads a selfie, our model matches the guest's face vectors with the indexed event photos and displays their matching pictures instantly.", open: false },
    { q: "Is it secure and private?", a: "Absolutely. We prioritize privacy. Guests only see photos they appear in, preventing others from browsing their personal photos. All uploads are processed securely, and data is protected using standard encryption.", open: false },
    { q: "What is the maximum number of photos supported?", a: "Our backend is optimized to index over 50,000+ photos per event. Regardless of the size, our search completes in under a second.", open: false },
    { q: "Can I try it for free?", a: "Yes! When you register your studio, you start on a free trial with full access to test our platform, upload test events, and experience the AI matching firsthand.", open: false },
  ]);

  const toggleFaq = (index) => {
    setFaqs(faqs.map((faq, i) => (i === index ? { ...faq, open: !faq.open } : faq)));
  };

  return (
    <div className="font-sans antialiased text-slate-800 bg-[#faf4ed]">
      <style>{`
        @keyframes shutterClick { 0%,28%,33%,61%,66%,94%,100%{transform:scale(1)} 1.5%,34.5%,67.5%{transform:scale(0.28)} }
        @keyframes flashPulse { 0%,28%,33%,61%,66%,94%,100%{opacity:0} 1.5%,34.5%,67.5%{opacity:1} }
        @keyframes ringPulse { 0%,30%,33%,63%,66%,96%,100%{transform:scale(1);opacity:0} 2%,35%,68%{transform:scale(1.7);opacity:.5} 6%,39%,72%{transform:scale(2.1);opacity:0} }
        @keyframes floatSlow { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-8px)} }
        @keyframes dashFlow { to { stroke-dashoffset:-20; } }
        @keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .shutter-lens{animation:shutterClick 9s ease-out infinite;transform-origin:center;transform-box:fill-box}
        .shutter-flash{animation:flashPulse 9s ease-out infinite}
        .shutter-ring{animation:ringPulse 9s ease-out infinite}
        .float-slow{animation:floatSlow 6s ease-in-out infinite}
        .dash-flow{animation:dashFlow 1.2s linear infinite}
        .marquee-track{animation:marquee 28s linear infinite}
        @media (prefers-reduced-motion: reduce){.shutter-lens,.shutter-flash,.shutter-ring,.float-slow,.dash-flow,.marquee-track{animation:none!important}}
      `}</style>

      {/* ================= HERO ================= */}
      {/* ================= HERO ================= */}
      <section className="relative bg-[#faf4ed] overflow-hidden">

        {/* ===== DESKTOP: photo wall with content overlay ===== */}
        <div className="hidden md:block relative">
          <div className="absolute inset-0 grid grid-cols-6 gap-1">
            {[
              "https://images.unsplash.com/photo-1519741497674-611481863552?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1470019693664-1d202d2c0907?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=500&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=500&auto=format&fit=crop&q=75",
            ].map((src, i) => (
              <div key={i} className="aspect-square bg-cover bg-center" style={{ backgroundImage: `url(${src})` }} />
            ))}
          </div>

          <div className="absolute inset-0 bg-gradient-to-r from-[#faf4ed] via-[#faf4ed]/92 to-[#faf4ed]/35" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#faf4ed]/30 via-transparent to-[#faf4ed]/50" />

          <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
            <div className="max-w-xl space-y-7 text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-rose-200/60 shadow-sm">
                <Sparkles size={14} className="fill-rose-500 text-rose-500" />
                <span className="text-rose-600 font-semibold text-xs tracking-wide">AI-Powered Guest Photo Delivery</span>
              </div>

              <h1 className="font-extrabold tracking-tight leading-[1.1] text-4xl lg:text-5xl xl:text-6xl text-slate-900 drop-shadow-sm">
                Deliver event photos{" "}
                <span className="bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 bg-clip-text text-transparent">
                  like magic.
                </span>
              </h1>

              <p className="text-slate-700 text-base lg:text-lg leading-relaxed font-medium max-w-lg">
                Your guests upload a selfie and instantly find every photo they appear in — no more manual scrolling through thousands of gallery images.
              </p>

              <div className="pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-rose-500 shadow-lg shadow-rose-500/25 hover:shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all duration-300"
                >
                  Register Your Studio <ArrowRight size={18} />
                </Link>
              </div>

              <div className="flex items-center gap-5 pt-2">
                <div className="flex -space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-xs font-bold text-slate-700 shadow-sm">JS</div>
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-rose-400 flex items-center justify-center text-xs font-bold text-white shadow-sm">AM</div>
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-amber-400 flex items-center justify-center text-xs font-bold text-slate-800 shadow-sm">RP</div>
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-xs font-bold text-white shadow-sm">+50</div>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Trusted by 500+ Studios</p>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    <Star size={14} className="fill-amber-500" />
                    <Star size={14} className="fill-amber-500" />
                    <Star size={14} className="fill-amber-500" />
                    <Star size={14} className="fill-amber-500" />
                    <Star size={14} className="fill-amber-500" />
                    <span className="text-xs font-bold ml-1.5 text-slate-600">(4.9/5 stars)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute top-20 right-6 lg:right-12 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 flex items-center gap-3 max-w-[220px]">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shrink-0">
                <CheckCircle size={18} />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Match Found</p>
                <h3 className="text-sm font-black text-slate-900 leading-tight">8 photos of you</h3>
                <p className="text-[10px] text-emerald-600 font-bold">in 0.8 seconds</p>
              </div>
            </div>
          </div>
        </div>

        {/* ===== MOBILE — matches desktop photo-wall style ===== */}
        <div className="md:hidden relative">
          <div className="absolute inset-0 grid grid-cols-3 gap-1">
            {[
              "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1470019693664-1d202d2c0907?w=400&auto=format&fit=crop&q=75",
              "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&auto=format&fit=crop&q=75",
            ].map((src, i) => (
              <div key={i} className="aspect-square bg-cover bg-center" style={{ backgroundImage: `url(${src})` }} />
            ))}
          </div>

          {/* Overlay — strong at top where badge/headline sit, fading down where photos should show a bit more, then solid again behind the bottom content block */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#faf4ed]/95 via-[#faf4ed]/75 to-[#faf4ed]/95" />

          <div className="relative px-6 pt-10 pb-10 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-white rounded-full border border-rose-200/60 shadow-sm">
              <Sparkles size={13} className="fill-rose-500 text-rose-500" />
              <span className="text-rose-600 font-semibold text-[11px] tracking-wide">AI-Powered Guest Photo Delivery</span>
            </div>

            <h1 className="font-extrabold tracking-tight leading-[1.15] text-3xl sm:text-4xl text-slate-900 drop-shadow-sm">
              Deliver event photos{" "}
              <span className="bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 bg-clip-text text-transparent">
                like magic.
              </span>
            </h1>

            <p className="text-slate-700 text-sm leading-relaxed font-medium">
              Your guests upload a selfie and instantly find every photo they appear in — no more manual scrolling through thousands of images.
            </p>

            <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-3.5 flex items-center gap-3 w-fit">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shrink-0">
                <CheckCircle size={16} />
              </div>
              <div>
                <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Match Found</p>
                <h3 className="text-xs font-black text-slate-900 leading-tight">8 photos of you in 0.8s</h3>
              </div>
            </div>

            <div className="pt-1">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-rose-500 shadow-lg shadow-rose-500/25 active:scale-[0.98] transition-all duration-300 w-full"
              >
                Register Your Studio <ArrowRight size={16} />
              </Link>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="flex -space-x-2.5">
                <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-700 shadow-sm">JS</div>
                <div className="w-8 h-8 rounded-full border-2 border-white bg-rose-400 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">AM</div>
                <div className="w-8 h-8 rounded-full border-2 border-white bg-amber-400 flex items-center justify-center text-[10px] font-bold text-slate-800 shadow-sm">RP</div>
                <div className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">+50</div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Trusted by 500+ Studios</p>
                <div className="flex items-center gap-0.5 text-amber-500">
                  <Star size={11} className="fill-amber-500" />
                  <Star size={11} className="fill-amber-500" />
                  <Star size={11} className="fill-amber-500" />
                  <Star size={11} className="fill-amber-500" />
                  <Star size={11} className="fill-amber-500" />
                  <span className="text-[10px] font-bold ml-1 text-slate-500">(4.9/5)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LOGO / STAT MARQUEE ================= */}
      <section className="bg-slate-900 py-6 overflow-hidden">
        <div className="flex whitespace-nowrap">
          <div className="marquee-track flex items-center gap-16 pr-16">
            {[...Array(2)].map((_, loop) => (
              <React.Fragment key={loop}>
                {["50,000+ photos/event", "99.8% AI accuracy", "< 1 sec search delivery", "10x faster delivery", "500+ studios trust BlinkPic", "Bank-grade encryption"].map((t, i) => (
                  <span key={i} className="flex items-center gap-3 text-slate-400 text-sm font-semibold tracking-wide">
                    <Sparkles size={14} className="text-rose-400" /> {t}
                  </span>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-24 bg-white relative">
        {/* Subtle decorative blob */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-rose-50/50 glow-spot" />

        <div className="max-w-7xl mx-auto px-6 relative">

          {/* Heading */}
          <div className="text-center mb-20 animate-slideUpFade">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-50 border border-rose-100 text-rose-600 text-xs font-extrabold uppercase tracking-wider font-inter">
              Why Choose BlinkPic
            </span>

            <h2 className="mt-5 text-4xl md:text-5xl font-outfit font-black tracking-tight text-slate-900 leading-tight">
              Traditional Photo Sharing <br />
              <span className="bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 bg-clip-text text-transparent">
                vs BlinkPic AI Experience
              </span>
            </h2>

            <p className="mt-5 text-slate-500 font-medium max-w-2xl mx-auto">
              Stop making guests scroll through thousands of event photos.
              Let AI instantly locate and deliver their memories directly to them.
            </p>
          </div>

          {/* Comparison Cards */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-28">

            {/* Old Way */}
            <div className="rounded-[2.5rem] border border-red-100/70 bg-red-50/30 p-8 md:p-10 transition-all duration-300 hover:shadow-md">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-red-100/80 flex items-center justify-center text-red-500 text-xl font-bold shrink-0">
                  😓
                </div>
                <h3 className="font-outfit font-black text-2xl text-slate-900">
                  Traditional Method
                </h3>
              </div>

              <ul className="space-y-5 font-inter">
                {[
                  "Guests scroll through thousands of photos",
                  "Hours wasted finding personal pictures",
                  "Photos often get missed and never seen",
                  "Manual gallery browsing is tedious",
                  "Low guest engagement & satisfaction",
                  "Delayed photo discovery days after the event",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3.5 group">
                    <div className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5 transition-transform group-hover:scale-110">
                      ✕
                    </div>
                    <span className="text-slate-600 font-medium text-sm md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* BlinkPic */}
            <div className="rounded-[2.5rem] bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-[#1e293b] p-8 md:p-10 text-white shadow-xl shadow-slate-900/10 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 glow-spot group-hover:scale-125 transition-transform duration-500" />

              <div className="flex items-center gap-4 mb-8 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-rose-500 flex items-center justify-center text-white text-lg font-bold shrink-0 shadow-md shadow-rose-500/15">
                  ⚡
                </div>
                <h3 className="font-outfit font-black text-2xl">
                  BlinkPic AI
                </h3>
              </div>

              <ul className="space-y-5 relative z-10 font-inter">
                {[
                  "Upload a selfie and get your photos instantly",
                  "AI finds matching photos automatically",
                  "Never miss event memories",
                  "Private, dedicated gallery for every guest",
                  "Higher guest satisfaction & word-of-mouth",
                  "Photos delivered within seconds of matching",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3.5 group">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 text-white flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 transition-transform group-hover:scale-110">
                      ✓
                    </div>
                    <span className="text-slate-200 font-medium text-sm md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* FEATURES GRID */}
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-outfit font-black text-slate-900 tracking-tight">
              Everything You Need To Delight Guests
            </h3>

            <p className="mt-4 text-slate-500 font-medium max-w-xl mx-auto">
              Powerful AI-driven features built specifically for photographers,
              studios, weddings, and large events.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                title: "AI Face Recognition",
                desc: "Instantly identifies guests and finds every matching photo in milliseconds.",
                icon: Sparkles,
                color: "text-rose-500",
                bg: "bg-rose-50",
                border: "hover:border-rose-200"
              },
              {
                title: "Selfie Upload",
                desc: "Guests upload a quick selfie and receive all their matched photos instantly.",
                icon: UploadCloud,
                color: "text-amber-500",
                bg: "bg-amber-50",
                border: "hover:border-amber-200"
              },
              {
                title: "Private Galleries",
                desc: "Guests only see photos they appear in, protecting privacy for everyone.",
                icon: Shield,
                color: "text-rose-500",
                bg: "bg-rose-50",
                border: "hover:border-rose-200"
              },
              {
                title: "Shareable Link/QR",
                desc: "Share one simple link or QR code at the event and let our AI do all the rest.",
                icon: ArrowUpRight,
                color: "text-amber-500",
                bg: "bg-amber-50",
                border: "hover:border-amber-200"
              },
              {
                title: "Instant Delivery",
                desc: "Photos matched and served in real-time, eliminating manual download queues.",
                icon: Zap,
                color: "text-rose-500",
                bg: "bg-rose-50",
                border: "hover:border-rose-200"
              },
              {
                title: "High Capacity Engine",
                desc: "Optimized to index 50,000+ photos per event without lag or delays.",
                icon: Camera,
                color: "text-amber-500",
                bg: "bg-amber-50",
                border: "hover:border-amber-200"
              },
              {
                title: "Team Collaboration",
                desc: "Add multiple photographers, editors, and assistants to streamline event management.",
                icon: Users,
                color: "text-rose-500",
                bg: "bg-rose-50",
                border: "hover:border-rose-200"
              },
              {
                title: "Stunning Experience",
                desc: "Deliver a premium, magical experience that wows your guests and clients.",
                icon: CheckCircle,
                color: "text-amber-500",
                bg: "bg-amber-50",
                border: "hover:border-amber-200"
              }
            ].map((f, idx) => {
              const IconComp = f.icon;
              return (
                <div key={idx} className={`bg-white border border-slate-100/80 rounded-[2rem] p-6 hover:shadow-xl hover:shadow-slate-100/50 hover:-translate-y-1.5 transition-all duration-300 group shadow-sm flex flex-col items-start ${f.border}`}>
                  <div className={`w-12 h-12 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-5 shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                    <IconComp size={20} className={f.color === "text-rose-500" ? "fill-rose-500/10" : "fill-amber-500/10"} />
                  </div>

                  <h4 className="font-outfit font-extrabold text-lg text-slate-900 mb-2">
                    {f.title}
                  </h4>

                  <p className="text-slate-500 text-sm leading-relaxed font-inter">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="py-24 bg-[#faf4ed] overflow-hidden relative">
        {/* Floating gradient highlights */}
        <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-rose-200/20 blur-3xl pointer-events-none" />
        <div className="absolute top-12 right-0 w-80 h-80 rounded-full bg-amber-200/10 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 text-center relative z-10">
          <div className="space-y-4 mb-16 animate-slideUpFade">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-rose-100/60 rounded-full border border-rose-200/50 text-rose-600 font-extrabold text-xs tracking-wider uppercase font-inter">
              <Camera size={14} className="text-rose-500" /><span>How BlinkPic Works</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-outfit font-black text-slate-900 tracking-tight leading-tight">
              One shutter click. <br className="sm:hidden" />
              <span className="bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 bg-clip-text text-transparent">Every guest tagged.</span>
            </h2>
            <p className="text-slate-500 font-medium text-base max-w-lg mx-auto leading-relaxed">
              From the initial upload to instant guest delivery — the entire journey happens in three simple, automated steps.
            </p>
          </div>

          {/* Desktop Timeline Layout */}
          <div className="hidden md:block mt-16 animate-slideUpFade animation-delay-100">
            <div className="flex items-center gap-6">

              {/* Camera Graphic Column */}
              <div className="shrink-0 flex flex-col items-center gap-3 w-[150px] group">
                <div className="float-slow transition-transform duration-300 group-hover:scale-105">
                  <svg width="140" height="108" viewBox="0 0 140 108" fill="none" style={{ filter: "drop-shadow(0 20px 25px rgba(244,63,94,.08))" }}>
                    <circle cx="18" cy="34" r="4" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="122" cy="34" r="4" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                    <rect x="10" y="30" width="120" height="60" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
                    <path d="M104 32 Q126 34 126 52 L126 82 Q126 88 118 88 L104 88 Z" fill="#0b1220" opacity="0.6" />
                    <rect x="16" y="18" width="108" height="16" rx="5" fill="#1e293b" />
                    <path d="M58 6 L82 6 L88 18 L52 18 Z" fill="#1e293b" />
                    <rect x="58" y="6" width="24" height="4" rx="2" fill="#334155" />
                    <rect x="63" y="2" width="14" height="5" rx="1" fill="#0f172a" />
                    <ellipse cx="112" cy="21" r="4.5" fill="#334155" />
                    <circle className="shutter-flash" cx="112" cy="21" r="4.5" fill="#fef08a" opacity="0" />
                    <rect x="20" y="21" width="10" height="7" rx="1.5" fill="#334155" />
                    <circle cx="52" cy="58" r="27" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.5" />
                    <circle cx="52" cy="58" r="20" fill="#0f172a" />
                    <circle className="shutter-ring" cx="52" cy="58" r="20" fill="none" stroke="#fbbf24" strokeWidth="2" />
                    <circle className="shutter-lens" cx="52" cy="58" r="12" fill="#fbbf24" />
                    <ellipse cx="45" cy="50" r="4" fill="#fef3c7" opacity="0.55" />
                    <circle cx="52" cy="58" r="24" fill="none" stroke="#334155" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.7" />
                    <circle cx="100" cy="58" r="7" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="100" cy="58" r="2" fill="#475569" />
                  </svg>
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-inter">The Shoot</span>
              </div>

              {/* Connecting Flow Arrow */}
              <div className="flex items-center shrink-0 -mx-2">
                <svg width="56" height="16" viewBox="0 0 56 16" fill="none">
                  <line x1="2" y1="8" x2="46" y2="8" stroke="#fb7185" strokeWidth="2" strokeDasharray="6 4" strokeLinecap="round" className="dash-flow" />
                  <path d="M42 3 L49 8 L42 13" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </div>

              {/* Three Steps Grid */}
              <div className="flex-1 grid grid-cols-3 gap-6 lg:gap-8">

                {/* Step 1 */}
                <div className="group relative">
                  <div className="relative rounded-[2rem] overflow-hidden shadow-lg shadow-slate-900/5 group-hover:shadow-2xl group-hover:shadow-rose-500/10 group-hover:-translate-y-2 transition-all duration-400 aspect-[4/5] ring-1 ring-slate-900/5">
                    <div className="absolute inset-0 bg-cover bg-center scale-105 group-hover:scale-110 transition-transform duration-500" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&auto=format&fit=crop&q=75)" }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/40 to-transparent" />

                    <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white font-black text-sm font-outfit">1</div>

                    <div className="absolute bottom-0 inset-x-0 p-6 text-left">
                      <span className="font-mono text-[9px] tracking-[0.2em] font-extrabold text-amber-300">STEP 01</span>
                      <h3 className="font-outfit font-extrabold text-lg text-white mt-1">Create The Gallery</h3>
                      <p className="text-slate-300 text-xs mt-1.5 leading-relaxed font-inter">Upload event photos and hit publish in minutes.</p>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="group relative md:-translate-y-4">
                  <div className="relative rounded-[2rem] overflow-hidden shadow-lg shadow-slate-900/5 group-hover:shadow-2xl group-hover:shadow-rose-500/10 group-hover:-translate-y-2 transition-all duration-400 aspect-[4/5] ring-1 ring-slate-900/5">
                    <div className="absolute inset-0 bg-cover bg-center scale-105 group-hover:scale-110 transition-transform duration-500" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=500&auto=format&fit=crop&q=75)" }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-rose-950/95 via-rose-900/40 to-transparent" />

                    {/* Laser scanner line graphic */}
                    <div className="absolute left-0 right-0 top-[38%] h-[2px] bg-gradient-to-r from-transparent via-rose-400 to-transparent shadow-md shadow-rose-400/80 animate-pulse" />

                    <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white font-black text-sm font-outfit">2</div>

                    <div className="absolute bottom-0 inset-x-0 p-6 text-left">
                      <span className="font-mono text-[9px] tracking-[0.2em] font-extrabold text-rose-300">STEP 02</span>
                      <h3 className="font-outfit font-extrabold text-lg text-white mt-1">AI Indexes Faces</h3>
                      <p className="text-slate-300 text-xs mt-1.5 leading-relaxed font-inter">Faces mapped in seconds, then encrypted for security.</p>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="group relative">
                  <div className="relative rounded-[2rem] overflow-hidden shadow-lg shadow-slate-900/5 group-hover:shadow-2xl group-hover:shadow-rose-500/10 group-hover:-translate-y-2 transition-all duration-400 aspect-[4/5] ring-1 ring-slate-900/5">
                    <div className="absolute inset-0 bg-cover bg-center scale-105 group-hover:scale-110 transition-transform duration-500" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&auto=format&fit=crop&q=75)" }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-amber-950/95 via-amber-900/30 to-transparent" />

                    <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white font-black text-sm font-outfit">3</div>

                    <div className="absolute bottom-0 inset-x-0 p-6 text-left">
                      <span className="font-mono text-[9px] tracking-[0.2em] font-extrabold text-amber-300">STEP 03</span>
                      <h3 className="font-outfit font-extrabold text-lg text-white mt-1">Instant Delivery</h3>
                      <p className="text-slate-300 text-xs mt-1.5 leading-relaxed font-inter">Guests upload selfie, finding all matched photos instantly.</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
          {/* Mobile Timeline Layout */}
          <div className="md:hidden mt-14 animate-slideUpFade animation-delay-100">
            <div className="flex flex-col items-center gap-2 mb-8">
              <div className="float-slow">
                <svg width="120" height="93" viewBox="0 0 140 108" fill="none" style={{ filter: "drop-shadow(0 15px 20px rgba(244,63,94,.08))" }}>
                  <circle cx="18" cy="34" r="4" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                  <circle cx="122" cy="34" r="4" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                  <rect x="10" y="30" width="120" height="60" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
                  <path d="M104 32 Q126 34 126 52 L126 82 Q126 88 118 88 L104 88 Z" fill="#0b1220" opacity="0.6" />
                  <rect x="16" y="18" width="108" height="16" rx="5" fill="#1e293b" />
                  <path d="M58 6 L82 6 L88 18 L52 18 Z" fill="#1e293b" />
                  <rect x="58" y="6" width="24" height="4" rx="2" fill="#334155" />
                  <rect x="63" y="2" width="14" height="5" rx="1" fill="#0f172a" />
                  <ellipse cx="112" cy="21" r="4.5" fill="#334155" />
                  <circle className="shutter-flash" cx="112" cy="21" r="4.5" fill="#fef08a" opacity="0" />
                  <rect x="20" y="21" width="10" height="7" rx="1.5" fill="#334155" />
                  <circle cx="52" cy="58" r="27" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.5" />
                  <circle cx="52" cy="58" r="20" fill="#0f172a" />
                  <circle className="shutter-ring" cx="52" cy="58" r="20" fill="none" stroke="#fbbf24" strokeWidth="2" />
                  <circle className="shutter-lens" cx="52" cy="58" r="12" fill="#fbbf24" />
                  <ellipse cx="45" cy="50" r="4" fill="#fef3c7" opacity="0.55" />
                  <circle cx="100" cy="58" r="7" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                  <circle cx="100" cy="58" r="2" fill="#475569" />
                </svg>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-inter">The Shoot</span>
            </div>

            <div className="relative flex flex-col gap-6">
              <div className="absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-rose-200 via-rose-300 to-rose-200 -z-10" />
              {[
                { n: 1, img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=75", from: "from-slate-900/92 via-slate-900/25", label: "STEP 01", labelColor: "text-amber-300", title: "Create the gallery", desc: "Upload event photos and publish in minutes." },
                { n: 2, img: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=600&auto=format&fit=crop&q=75", from: "from-rose-950/92 via-rose-900/25", label: "STEP 02", labelColor: "text-rose-300", title: "AI reads every face", desc: "Faces mapped in seconds, then encrypted.", scan: true },
                { n: 3, img: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600&auto=format&fit=crop&q=75", from: "from-amber-950/92 via-amber-900/20", label: "STEP 03", labelColor: "text-amber-300", title: "Guests find themselves", desc: "Scan, selfie, get every matching photo." },
              ].map((s) => (
                <div key={s.n} className="group relative rounded-[2rem] overflow-hidden shadow-lg shadow-slate-900/10 aspect-[16/10] ring-1 ring-slate-900/5">
                  <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${s.img})` }} />
                  <div className={`absolute inset-0 bg-gradient-to-t ${s.from} to-transparent`} />
                  {s.scan && <div className="absolute left-0 right-0 top-[38%] h-[2px] bg-gradient-to-r from-transparent via-rose-300/90 to-transparent" />}
                  <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white font-black text-sm">{s.n}</div>
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-left font-inter">
                    <span className={`font-mono text-[9px] tracking-[0.2em] font-black ${s.labelColor}`}>{s.label}</span>
                    <h3 className="font-outfit font-extrabold text-lg text-white mt-1">{s.title}</h3>
                    <p className="text-slate-200 text-xs mt-1.5 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>                {/* ================= CONTACT ================= */}
      <section id="contact-us" className="py-24 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-72 h-72 rounded-full bg-amber-200/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-0 w-80 h-80 rounded-full bg-rose-200/20 blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="text-center space-y-4 mb-16 animate-slideUpFade">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-rose-100/60 rounded-full border border-rose-200/50 text-rose-600 font-extrabold text-xs tracking-wider uppercase font-inter">
              <Mail size={14} className="text-rose-500" /><span>Get In Touch</span>
            </div>
            <p className="text-3xl sm:text-4xl font-outfit font-black text-slate-900 tracking-tight leading-tight">Contact Our Team</p>
            <p className="text-slate-500 font-medium text-base max-w-lg mx-auto">Have questions about BlinkPic? Fill out the form below, and we'll get back to you as soon as possible.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">

            {/* Contact details card */}
            <div className="lg:col-span-5 relative rounded-[2.5rem] overflow-hidden shadow-xl shadow-rose-500/5 flex flex-col justify-between p-8 md:p-10 min-h-[560px] animate-slideUpFade">
              <div className="absolute inset-0 bg-cover bg-center scale-105" style={{ backgroundImage: "url(https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=700&auto=format&fit=crop&q=70)" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-900/20" />
              <div className="absolute inset-0 bg-gradient-to-br from-rose-900/35 via-transparent to-transparent" />

              <div className="relative z-10 space-y-8 font-inter">
                <div>
                  <h3 className="text-2xl md:text-3xl font-outfit font-black text-white tracking-tight leading-tight">Let's build something magical together.</h3>
                  <p className="text-slate-200 text-sm mt-3 leading-relaxed font-medium">Interested in setting up BlinkPic for your studio or events? Reach out directly or submit the form. Our response team will connect with you within 24 hours.</p>
                </div>
                <div className="space-y-4">
                  {[
                    [Phone, "Phone Number", "+1 (555) 234-5678", "from-rose-400 to-rose-500"],
                    [Mail, "Email Address", "support@blinkpic.com", "from-amber-400 to-amber-500"],
                    [MapPin, "Studio Headquarters", "100 Creative Parkway, Suite 500\nSan Francisco, CA 94107", "from-rose-400 to-rose-500"],
                  ].map(([Icon, label, val, grad], i) => (
                    <div key={i} className="group flex items-center gap-4 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center text-white shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <h4 className="text-[10px] font-extrabold text-slate-200 uppercase tracking-widest leading-none">{label}</h4>
                        <p className="text-sm font-semibold text-white mt-1.5 whitespace-pre-line leading-snug">{val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative z-10 pt-6 border-t border-white/20 mt-8 font-inter">
                <div className="flex items-center gap-2">
                  <div className="relative w-2.5 h-2.5">
                    <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" />
                    <div className="absolute inset-0 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-xs text-slate-200 font-bold uppercase tracking-wider">All support systems operational</p>
                </div>
              </div>
            </div>

            {/* Form card */}
            <div className="lg:col-span-7 bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-xl shadow-slate-100/50 animate-slideUpFade">
              {submitSuccess ? (
                <div className="h-full flex flex-col justify-center items-center text-center py-12 space-y-6">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping" />
                    <div className="relative w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 flex items-center justify-center text-emerald-500 shadow-sm">
                      <CheckCircle size={36} className="stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="space-y-2 max-w-md">
                    <h3 className="text-2xl font-outfit font-black text-slate-900">Message Sent Successfully!</h3>
                    <p className="text-slate-500 text-sm leading-relaxed font-medium">Thank you for contacting us. We have received your inquiry and our representative will reach out to you shortly.</p>
                  </div>
                  <button onClick={() => setSubmitSuccess(false)} className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-8 py-3.5 rounded-2xl shadow-md transition-all text-sm hover:-translate-y-0.5 active:translate-y-0">
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 font-inter">

                    <div className="space-y-2">
                      <label htmlFor="name" className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest font-outfit">Full Name <span className="text-rose-500">*</span></label>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors pointer-events-none"><Users size={16} /></div>
                        <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} placeholder="Your name"
                          className={`w-full pl-11 pr-4 py-3.5 rounded-xl border outline-none transition-all duration-200 text-sm bg-slate-50/50 focus:bg-white ${errors.name ? "border-rose-300 animate-shake" : "border-slate-200/80 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5"}`} />
                      </div>
                      {errors.name && <p className="text-xs text-rose-500 font-semibold flex items-center gap-1"><AlertCircle size={12} />{errors.name}</p>}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest font-outfit">Email Address <span className="text-rose-500">*</span></label>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors pointer-events-none"><Mail size={16} /></div>
                        <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="you@example.com"
                          className={`w-full pl-11 pr-4 py-3.5 rounded-xl border outline-none transition-all duration-200 text-sm bg-slate-50/50 focus:bg-white ${errors.email ? "border-rose-300 animate-shake" : "border-slate-200/80 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5"}`} />
                      </div>
                      {errors.email && <p className="text-xs text-rose-500 font-semibold flex items-center gap-1"><AlertCircle size={12} />{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 font-inter">
                    <div className="space-y-2">
                      <label htmlFor="phone" className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest font-outfit">Phone Number <span className="text-rose-500">*</span></label>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors pointer-events-none"><Phone size={16} /></div>
                        <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+1 (555) 000-0000"
                          className={`w-full pl-11 pr-4 py-3.5 rounded-xl border outline-none transition-all duration-200 text-sm bg-slate-50/50 focus:bg-white ${errors.phone ? "border-rose-300 animate-shake" : "border-slate-200/80 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5"}`} />
                      </div>
                      {errors.phone && <p className="text-xs text-rose-500 font-semibold flex items-center gap-1"><AlertCircle size={12} />{errors.phone}</p>}
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="studioName" className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest font-outfit">Studio Name <span className="text-rose-500">*</span></label>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors pointer-events-none"><Camera size={16} /></div>
                        <input type="text" id="studioName" name="studioName" value={formData.studioName} onChange={handleInputChange} placeholder="Your Studio/Company"
                          className={`w-full pl-11 pr-4 py-3.5 rounded-xl border outline-none transition-all duration-200 text-sm bg-slate-50/50 focus:bg-white ${errors.studioName ? "border-rose-300 animate-shake" : "border-slate-200/80 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5"}`} />
                      </div>
                      {errors.studioName && <p className="text-xs text-rose-500 font-semibold flex items-center gap-1"><AlertCircle size={12} />{errors.studioName}</p>}
                    </div>
                  </div>

                  <div className="space-y-2 font-inter">
                    <label htmlFor="address" className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest font-outfit">Address <span className="text-rose-500">*</span></label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors pointer-events-none"><MapPin size={16} /></div>
                      <input type="text" id="address" name="address" value={formData.address} onChange={handleInputChange} placeholder="Studio / Business Address"
                        className={`w-full pl-11 pr-4 py-3.5 rounded-xl border outline-none transition-all duration-200 text-sm bg-slate-50/50 focus:bg-white ${errors.address ? "border-rose-300 animate-shake" : "border-slate-200/80 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5"}`} />
                    </div>
                    {errors.address && <p className="text-xs text-rose-500 font-semibold flex items-center gap-1"><AlertCircle size={12} />{errors.address}</p>}
                  </div>

                  <div className="space-y-2 font-inter">
                    <label htmlFor="message" className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest font-outfit">Message <span className="text-rose-500">*</span></label>
                    <textarea id="message" name="message" value={formData.message} onChange={handleInputChange} rows={4} placeholder="How can we help you? Describe your requirements..."
                      className={`w-full px-4 py-3.5 rounded-xl border outline-none transition-all duration-200 text-sm bg-slate-50/50 focus:bg-white resize-none ${errors.message ? "border-rose-300 animate-shake" : "border-slate-200/80 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5"}`} />
                    {errors.message && <p className="text-xs text-rose-500 font-semibold flex items-center gap-1"><AlertCircle size={12} />{errors.message}</p>}
                  </div>

                  {submitError && (
                    <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fadeIn font-inter">
                      <AlertCircle size={16} /><span>{submitError}</span>
                    </div>
                  )}

                  <button type="submit" disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 disabled:from-slate-400 disabled:to-slate-500 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-rose-500/20 hover:shadow-xl hover:shadow-rose-500/25 transition-all text-center flex items-center justify-center gap-2 group text-sm hover:-translate-y-0.5 active:translate-y-0 duration-300">
                    {isSubmitting ? (<><Loader2 className="animate-spin" size={18} /><span>Sending Message...</span></>) : (<><span>Send Message</span><Send size={16} className="group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform" /></>)}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="py-24 bg-[#faf4ed] border-t border-rose-100/40 relative">
        <div className="max-w-3xl mx-auto px-6 relative z-10">

          <div className="text-center space-y-4 mb-16 animate-slideUpFade">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-rose-100/60 rounded-full border border-rose-200/50 text-rose-600 font-extrabold text-xs tracking-wider uppercase font-inter">
              <span>FAQ</span>
            </div>
            <p className="text-3xl sm:text-4xl font-outfit font-black text-slate-900 tracking-tight leading-tight">Frequently Asked Questions</p>
          </div>

          <div className="space-y-4 font-inter">
            {faqs.map((faq, idx) => (
              <div key={idx} className={`border rounded-2xl overflow-hidden transition-all duration-300 ${faq.open ? "border-rose-200 bg-white shadow-md shadow-rose-500/2" : "border-slate-200/60 bg-[#faf4ed]/40"}`}>
                <button onClick={() => toggleFaq(idx)} className="w-full flex items-center justify-between p-6 text-left font-bold text-slate-800 text-sm md:text-base hover:bg-white/50 transition-colors">
                  <span className="font-outfit text-slate-900">{faq.q}</span>
                  {faq.open ? <ChevronUp size={18} className="text-rose-500 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
                </button>
                {faq.open && (
                  <div className="p-6 pt-0 text-slate-500 text-xs md:text-sm leading-relaxed border-t border-slate-100/60 bg-white animate-fadeIn font-medium font-inter">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950" />
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)", backgroundSize: "56px 56px" }} />

        <div className="relative max-w-4xl mx-auto px-6 text-center space-y-8 animate-slideUpFade">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 text-rose-300 font-extrabold text-xs tracking-wider uppercase font-inter">
            <Sparkles size={14} className="fill-rose-400 text-rose-400" />
            <span>Join 500+ studios already delivering magic</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-outfit font-black text-white tracking-tight leading-tight">
            Ready to revolutionize <br />your photo delivery?
          </h2>

          <p className="text-slate-300 text-base md:text-lg max-w-lg mx-auto leading-relaxed font-inter font-medium">
            Create your account in seconds, publish event galleries, and wow guests with instant AI facial matching.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/register" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-extrabold px-10 py-4 rounded-2xl shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 group text-sm">
              Register Your Studio
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#contact-us" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm hover:bg-white/15 border border-white/20 text-white font-bold px-10 py-4 rounded-2xl transition-all duration-300 text-sm">
              Talk to Sales
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pt-8 text-slate-400 text-xs font-semibold font-inter">
            <div className="flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-400" /><span>No credit card required</span></div>
            <div className="flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-400" /><span>Free 14-day trial</span></div>
            <div className="flex items-center gap-1.5"><CheckCircle size={14} className="text-emerald-400" /><span>Cancel anytime</span></div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;