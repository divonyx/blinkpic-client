import { Search, Bell, Menu, ChevronDown, User, LogOut, Camera, CheckCircle, Upload, Star, Trash2 } from "lucide-react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import notificationServices from "../redux/services/studioServices/notificationServices";

const notificationIcons = {
  system: {
    icon: CheckCircle,
    iconColor: "text-emerald-500",
    iconBg: "bg-emerald-50",
  },

  photos_uploaded: {
    icon: Upload,
    iconColor: "text-amber-500",
    iconBg: "bg-amber-50",
  },

  review: {
    icon: Star,
    iconColor: "text-yellow-500",
    iconBg: "bg-yellow-50",
  },

  face: {
    icon: Camera,
    iconColor: "text-rose-500",
    iconBg: "bg-rose-50",
  },
};

const Header = ({ showSearch = true, collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = () => {
    localStorage.removeItem("studioToken");
    localStorage.removeItem("studioData");
    navigate("/login");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const response = await notificationServices.getNotifications();

      if (response.success) {
        setNotifications(response.data.notifications || []);
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Notification Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      const response = await notificationServices.markNotificationRead(id);

      if (response.success) {
        fetchNotifications();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const markAllRead = async () => {
    try {
      const response = await notificationServices.markAllNotificationsRead();

      if (response.success) {
        fetchNotifications();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      const response = await notificationServices.deleteNotification(id);

      if (response.success) {
        fetchNotifications();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteAllNotifications = async () => {
    try {
      const response = await notificationServices.deleteAllNotifications();

      if (response.success) {
        fetchNotifications();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-rose-100/40 text-slate-700">
      <div className="h-20 pr-8 pl-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 text-slate-500 hover:bg-rose-50/50 rounded-lg transition-colors hover:cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-6">
          {showSearch && (
            <div className="relative hidden md:block">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-64 pl-10 pr-4 py-2.5 bg-white border border-slate-200 text-slate-800 placeholder-slate-400 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
              />
            </div>
          )}

          <div className="flex items-center gap-4">

            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                className="relative p-2 text-slate-500 hover:text-rose-500 transition-colors bg-white hover:bg-rose-50/40 rounded-lg border border-slate-200 cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-rose-500 text-white text-[10px] font-bold rounded-full px-1 ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-[-110px] sm:right-0 mt-2 w-[300px] sm:w-80 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50"
                  style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.10)" }}>

                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 bg-rose-100 text-rose-600 text-[11px] font-bold rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-xs text-rose-500 font-semibold hover:text-rose-600 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={handleDeleteAllNotifications}
                        className="text-xs text-rose-500 font-semibold hover:text-rose-600 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        Delete All
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-slate-50">
                    {loading ? (
                      <div className="p-6 text-center text-sm text-slate-500">
                        Loading...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-500">
                        No notifications found.
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const config =
                          notificationIcons[n.type] || notificationIcons.system;

                        const Icon = config.icon;
                        return (
                          <div
                            key={n._id}
                            className={`flex items-start gap-3 px-4 py-3 transition-colors cursor-pointer ${!n.isRead ? "bg-rose-50/40 hover:bg-rose-50/70" : "hover:bg-slate-50"
                              }`}
                            onClick={() => {
                              if (!n.isRead) {
                                handleMarkRead(n._id);
                              }
                            }}
                          >
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.iconBg}`}
                            >
                              <Icon size={16} className={config.iconColor} />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold leading-snug ${!n.isRead ? "text-slate-800" : "text-slate-600"}`}>
                                {n.title}
                              </p>
                              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                              <p className="text-[11px] text-slate-300 mt-1 font-medium">{new Date(n.createdAt).toLocaleString()}</p>
                            </div>

                            {!n.isRead && (
                              <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteNotification(n._id);
                              }}
                              className="p-1 rounded hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
                className="flex items-center gap-3 px-2 py-1.5 bg-white hover:bg-rose-50/40 rounded-lg transition-colors border border-slate-200 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-rose-500/10">
                  {JSON.parse(localStorage.getItem("studioData") || "{}").studioName?.substring(0, 2).toUpperCase() || "SP"}
                </div>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-semibold text-slate-700 leading-none">{JSON.parse(localStorage.getItem("studioData") || "{}").studioName || "Studio Partner"}</span>
                  <span className="text-xs text-slate-500 mt-0.5">{JSON.parse(localStorage.getItem("studioData") || "{}").fullName || "Studio Owner"}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 overflow-hidden">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-rose-50/50 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;