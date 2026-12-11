import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Image as ImageIcon, Calendar, MapPin, ArrowRight } from "lucide-react";
import eventService from "../../redux/services/studioServices/eventService";
import { BASE_URL } from "../../../config/api";

const RecentEvents = () => {
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentEvents = async () => {
      try {
        const res = await eventService.getAllEvents({ limit: 3 });
        if (res.success) {
          setRecentEvents(res.data);
        }
      } catch (error) {
        console.error("Failed to fetch recent events", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentEvents();
  }, []);

  return (
    <div className="xl:col-span-2 bg-white rounded-3xl border border-rose-100/30 p-2 sm:p-6 shadow-sm hover:shadow-md hover:shadow-rose-500/5 transition-all duration-300 flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-extrabold text-slate-800 text-lg">Recent Events</h3>
          <p className="text-xs text-slate-400">Quick view of your recently updated events</p>
        </div>
        <button
          onClick={() => navigate("/events")}
          className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-wider flex items-center gap-1 group cursor-pointer"
        >
          View all events
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1">
        {loading ? (
          <div className="col-span-3 py-10 flex justify-center text-sm font-medium text-slate-400">Loading events...</div>
        ) : recentEvents.length === 0 ? (
          <div className="col-span-3 py-10 flex justify-center text-sm font-medium text-slate-400">No events found. Create one!</div>
        ) : (
          recentEvents.map((event) => {
            let badgeColor = "bg-slate-50 text-slate-600 border border-slate-200/50";
            if (event.status === "Live") badgeColor = "bg-emerald-50 text-emerald-700 border border-emerald-200/50";
            if (event.status === "Proofing") badgeColor = "bg-amber-50 text-amber-700 border border-amber-200/50";
            if (event.status === "Ended") badgeColor = "bg-purple-50 text-purple-700 border border-purple-200/50";

            let coverImage = event.coverImage ? `${BASE_URL}${event.coverImage}` : "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?q=80&w=800&auto=format&fit=crop";

            return (
              <div
                key={event._id}
                onClick={() => navigate(`/events/${event._id}`)}
                className="group bg-white rounded-2xl border border-rose-100/80 overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="h-42 w-full overflow-hidden relative bg-slate-100 shrink-0">
                  <img
                    src={coverImage}
                    alt={event.eventName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${badgeColor}`}>
                    {event.status}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-sm leading-snug group-hover:text-rose-500 transition-colors line-clamp-1">
                      {event.eventName}
                    </h4>
                    <div className="flex flex-col gap-1 mt-2 text-[11px] text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {new Date(event.eventDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {event.location}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-rose-100/80 flex justify-between items-center text-[11px] font-semibold text-slate-500">
                    <div className="flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-rose-400" />
                      <span>{event.photoCount || 0} photos</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default RecentEvents;