import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Menu, X, Shield, ArrowRight } from "lucide-react";

const PublicHeader = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasStudioToken, setHasStudioToken] = useState(false);
  const [hasAdminToken, setHasAdminToken] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setHasStudioToken(!!localStorage.getItem("studioToken"));
    setHasAdminToken(!!localStorage.getItem("adminToken"));
  }, []);

  const handleScroll = (id) => {
    setIsOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#faf4ed]/85 backdrop-blur-md border-b border-rose-100/40 text-slate-800 transition-all duration-300">
      <div className="mx-auto px-6 h-20 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-xl flex items-center justify-center shadow-md shadow-rose-500/15 text-white transition-transform group-hover:scale-105">
            <Camera size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 bg-clip-text text-transparent">
              BlinkPic
            </span>
            <div className="text-[9px] uppercase tracking-[1.5px] text-slate-400 font-semibold -mt-0.5">
              AI Photo Delivery
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-slate-600">
          <button
            onClick={() => handleScroll("features")}
            className="hover:text-rose-600 transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => handleScroll("how-it-works")}
            className="hover:text-rose-600 transition-colors cursor-pointer"
          >
            How it Works
          </button>
          {/* <button
            onClick={() => handleScroll("pricing")}
            className="hover:text-rose-600 transition-colors cursor-pointer"
          >
            Pricing
          </button> */}
          <button
            onClick={() => handleScroll("contact-us")}
            className="hover:text-rose-600 transition-colors cursor-pointer"
          >
            Contact
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/login"
            className="text-slate-600 hover:text-rose-600 font-semibold text-sm px-4 py-2 transition-colors"
          >
            Studio Login
          </Link>
          <Link
            to="#contact"
            className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-rose-500/10 hover:shadow-lg hover:shadow-rose-500/15 transition-all"
          >
            Get Started
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 -mr-2 text-slate-600 hover:bg-rose-50/50 rounded-lg md:hidden transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-rose-100/50 shadow-xl py-6 px-6 space-y-6 flex flex-col items-stretch animate-fadeIn">
          <nav className="flex flex-col gap-4 font-semibold text-slate-700">
            <button
              onClick={() => handleScroll("features")}
              className="text-left py-2 border-b border-slate-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => handleScroll("how-it-works")}
              className="text-left py-2 border-b border-slate-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
              How it Works
            </button>
            {/* <button
              onClick={() => handleScroll("pricing")}
              className="text-left py-2 border-b border-slate-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Pricing
            </button> */}
            <button
              onClick={() => handleScroll("contact-us")}
              className="text-left py-2 border-b border-slate-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex flex-col gap-3 pt-2">
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="text-slate-700 border border-slate-200 text-center font-semibold py-3 rounded-xl transition-colors hover:bg-slate-50"
            >
              Studio Login
            </Link>
            <Link
              to="/register"
              onClick={() => setIsOpen(false)}
              className="bg-gradient-to-r from-amber-500 to-rose-500 text-white text-center font-semibold py-3 rounded-xl shadow-md transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicHeader;