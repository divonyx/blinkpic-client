import { Link } from "react-router-dom";
import { Camera, Mail } from "lucide-react";

const PublicFooter = () => {
  return (
    <footer className="bg-[#faf4ed] text-slate-600 py-16 border-t border-rose-100/40 relative overflow-hidden">
      <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-rose-500/5 blur-3xl pointer-events-none" />

      <div className="mx-auto px-16 grid grid-cols-1 md:grid-cols-4 gap-10 relative z-10">

        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-lg flex items-center justify-center text-white">
              <Camera size={18} className="stroke-[2.5]" />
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
          <p className="text-sm leading-relaxed max-w-xs text-slate-500">
            Delivering event photos directly to guests like magic. Built on cutting-edge private AI face recognition.
          </p>
        </div>

        <div>
          <h4 className="text-md font-bold text-slate-800 uppercase tracking-wider mb-4">Product</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#features" className="hover:text-rose-500 transition-colors">Features</a></li>
            <li><a href="#how-it-works" className="hover:text-rose-500 transition-colors">How It Works</a></li>
            {/* <li><a href="#pricing" className="hover:text-rose-500 transition-colors">Pricing</a></li> */}
            <li><a href="#contact-us" className="hover:text-rose-500 transition-colors">Contact Us</a></li>
            <li><Link to="/register" className="hover:text-rose-500 transition-colors">Create Studio</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-md font-bold text-slate-800 uppercase tracking-wider mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-rose-500 transition-colors">Documentation</a></li>
            <li><a href="#" className="hover:text-rose-500 transition-colors">Help Center</a></li>
            {/* <li><a href="#" className="hover:text-rose-500 transition-colors">Terms of Service</a></li> */}
            {/* <li><a href="#" className="hover:text-rose-500 transition-colors">Privacy Policy</a></li> */}
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-md font-bold text-slate-800 uppercase tracking-wider mb-2">Get in touch</h4>
          <p className="text-sm text-slate-500">
            Have questions? Reach out to our support team.
          </p>
          <a
            href="mailto:support@blinkpic.com"
            className="inline-flex items-center gap-2 text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors"
          >
            <Mail size={14} />
            support@blinkpic.com
          </a>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;