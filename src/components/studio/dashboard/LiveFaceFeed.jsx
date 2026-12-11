import React, { useState, useEffect } from "react";
import dashboardService from "../../redux/services/studioServices/dashboardService";
import { Loader2 } from "lucide-react";

const LiveFaceFeed = () => {
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const res = await dashboardService.getFaceAIFeed();
        if (res?.success) {
          setFeed(res.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch Face AI feed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-rose-100/30 p-4 sm:p-6 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300 flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <h3 className="font-semibold text-slate-800">Face AI</h3>
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/50">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Live
        </span>
      </div>

      <div className="overflow-x-auto custom-scrollbar md:pb-1 pb-0">
        <div className="space-y-4 min-w-max">
          {loading ? (
            <div className="flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-rose-500 animate-spin" />
            </div>
          ) : feed.length === 0 ? (
            <div className="text-slate-400 text-xs text-center py-8 font-medium">
              No face searches recorded yet.
            </div>
          ) : (
            feed.map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-xl hover:bg-rose-50/20 transition-colors border border-transparent hover:border-rose-100/30">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-rose-600 flex flex-shrink-0 items-center justify-center text-white font-semibold text-sm shadow-md shadow-rose-500/10">
                  {item.initials}
                </div>
                <div>
                  <p className="text-sm text-slate-700 whitespace-nowrap">
                    <span className="font-semibold text-slate-900">{item.name}</span> found
                    <span className="font-bold text-rose-500"> {item.found} photos</span>
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span className="whitespace-nowrap">{item.timeAgo}</span>
                    <span>•</span>
                    <span className="whitespace-nowrap">{item.eventName}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveFaceFeed;