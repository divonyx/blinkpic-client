import { Plus, Camera } from "lucide-react";
import { useNavigate } from "react-router-dom";

const WelcomeBanner = ({ photosThisWeek = 0 }) => {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-transparent border border-rose-100/30 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-all duration-300">

      <div className="absolute right-12 top-1/2 -translate-y-1/2 text-rose-500/5 pointer-events-none hidden lg:block">
        <Camera className="w-48 h-48 -rotate-12" />
      </div>

      <div className="space-y-2 relative z-10">
        <div className="flex items-center gap-2 text-rose-600 font-bold text-sm uppercase tracking-wider">
          <Camera className="w-4 h-4" />
          <span>Studio Workspace</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
          Welcome back, Studio Partner! 👋
        </h1>
        <p className="text-slate-600 max-w-xl text-sm md:text-base">
          You have uploaded <span className="font-bold text-rose-600">{Number(photosThisWeek).toLocaleString()} photos</span> this week across your active galleries. All faces are indexed and ready for your guests to search.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10 w-full md:w-auto">
        <button
          onClick={() => navigate("/events/add")}
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-rose-500 text-white px-5 py-3 rounded-xl text-sm font-bold hover:from-amber-500 hover:to-rose-600 transition-all shadow-md shadow-rose-500/10 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </button>
      </div>
    </div>
  );
};

export default WelcomeBanner;