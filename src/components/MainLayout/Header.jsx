import { Search, Bell, Menu, ChevronDown, User, LogOut, ShieldAlert, AlertTriangle, CheckCircle, Info, Check, X, Trash2 } from "lucide-react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logoutAdmin } from "../redux/slices/adminAuthSlice";
import notificationService from "../redux/services/adminServices/notificationService";

function Header({ showSearch = true, collapsed, setCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  let title = "Dashboard";
  let subtitle = "Platform overview";

  if (location.pathname.includes("/studios")) {
    title = "Studios";
    subtitle = "Manage platform studios";
  } else if (location.pathname.includes("/events")) {
    title = "Events";
    subtitle = "Manage platform events";
  }

  const dispatch = useDispatch();
  const { admin } = useSelector((state) => state.adminAuth);

  const handleLogout = () => {
    dispatch(logoutAdmin());
    navigate("/admin/login");
  };

  const formatTime = (createdAt) => {
    if (!createdAt) return "";
    const diffMs = Date.now() - new Date(createdAt).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin} mins ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} ${diffHr === 1 ? "hour" : "hours"} ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} ${diffDay === 1 ? "day" : "days"} ago`;
  };

  const mapApiNotification = (item) => {
    const category = item.type || "system";

    let severity = "info";
    if (item.title?.toLowerCase().includes("flag") || item.message?.toLowerCase().includes("flagged") || category === "compliance") {
      severity = "critical";
    } else if (item.message?.toLowerCase().includes("limit") || item.message?.toLowerCase().includes("capacity") || item.title?.toLowerCase().includes("alert")) {
      severity = "warning";
    } else if (item.title?.toLowerCase().includes("upgrade") || item.title?.toLowerCase().includes("success")) {
      severity = "success";
    }

    let actionUrl = "/admin/dashboard";
    if (category === "compliance" || item.message?.includes("event")) {
      actionUrl = "/admin/events";
    } else if (category === "studio") {
      actionUrl = "/admin/studios";
    } else if (category === "billing") {
      actionUrl = "/admin/revenue";
    } else if (category === "support") {
      actionUrl = "/admin/support";
    }

    return {
      id: item._id,
      title: item.title || "Notification",
      message: item.message || "",
      time: formatTime(item.createdAt),
      timestamp: new Date(item.createdAt).getTime(),
      category: category,
      severity: severity,
      read: item.isRead || false,
      actionUrl: actionUrl
    };
  };

  const [hasUnread, setHasUnread] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const checkNotifications = async () => {
    try {
      const res = await notificationService.getNotifications();
      if (res && res.data) {
        const list = (res.data.notifications || []).map(mapApiNotification);
        setNotifications(list);
        setHasUnread(res.data.unreadCount > 0 || list.some((n) => !n.read));
      }
    } catch (err) {
      console.error("Failed to check notifications in Header", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllRead();
      window.dispatchEvent(new Event("notifications_updated"));
    } catch (err) {
      console.error("Failed to mark all notifications read in Header", err);
    }
  };

  const handleNotifClick = async (id, actionUrl) => {
    try {
      await notificationService.markAsRead(id);
      setIsModalOpen(false);
      window.dispatchEvent(new Event("notifications_updated"));
      navigate(actionUrl);
    } catch (err) {
      console.error("Failed to mark notification read on click in Header", err);
      setIsModalOpen(false);
      navigate(actionUrl);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);

      window.dispatchEvent(new Event("notifications_updated"));
    } catch (err) {
      console.error("Failed to delete notification", err);
    }
  };

  const handleClearAllNotifications = async () => {
    try {
      await notificationService.clearAllNotifications();

      setNotifications([]);
      setHasUnread(false);

      window.dispatchEvent(new Event("notifications_updated"));
    } catch (err) {
      console.error("Failed to clear notifications", err);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsModalOpen(false);
      }
    }

    checkNotifications();
    window.addEventListener("notifications_updated", checkNotifications);
    window.addEventListener("storage", checkNotifications);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("notifications_updated", checkNotifications);
      window.removeEventListener("storage", checkNotifications);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
      <div className="h-20 pr-8 pl-2 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors hover:cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

        </div>

        {/* Right */}
        <div className="flex items-center gap-6">
          {showSearch && (
            <div className="relative hidden md:block">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search studios, events..."
                className="w-80 pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="relative flex items-center animate-fadeIn" ref={notifRef}>
              <button
                onClick={() => setIsModalOpen(!isModalOpen)}
                className={`relative p-2 transition-colors rounded-lg border cursor-pointer ${isModalOpen
                  ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                  : "text-slate-400 hover:text-slate-600 bg-slate-100 border-slate-200"
                  }`}
              >
                <Bell className="w-5 h-5" />
                {hasUnread && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>
                )}
              </button>

              {isModalOpen && (
                <div className="fixed left-4 right-4 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 py-1 overflow-hidden z-30 animate-fadeIn select-none">
                  <div className="flex items-center gap-3 justify-end p-2">
                    {notifications.some((n) => !n.read) && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-indigo-600 font-bold hover:text-indigo-800 transition cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}

                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearAllNotifications}
                        className="text-xs text-red-600 font-bold hover:text-red-800 transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 4).map((notif) => {
                        const getIcon = () => {
                          const iconClass = "w-4 h-4";
                          if (notif.severity === "critical") return <ShieldAlert className={`${iconClass} text-rose-600`} />;
                          if (notif.severity === "warning") return <AlertTriangle className={`${iconClass} text-amber-500`} />;
                          if (notif.severity === "success") return <CheckCircle className={`${iconClass} text-emerald-500`} />;
                          return <Info className={`${iconClass} text-blue-500`} />;
                        };

                        const getBgColor = () => {
                          if (notif.severity === "critical") return "bg-rose-50 border border-rose-100";
                          if (notif.severity === "warning") return "bg-amber-50 border border-amber-100";
                          if (notif.severity === "success") return "bg-emerald-50 border border-emerald-100";
                          return "bg-blue-50 border border-blue-100";
                        };

                        return (
                          <div
                            key={notif.id}
                            onClick={() => handleNotifClick(notif.id, notif.actionUrl)}
                            className={`p-4 flex gap-3 hover:bg-slate-50 transition cursor-pointer relative ${!notif.read ? "bg-indigo-50/20" : ""
                              }`}
                          >
                            {!notif.read && (
                              <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r" />
                            )}

                            <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${getBgColor()}`}>
                              {getIcon()}
                            </div>

                            <div className="flex justify-end items-center">
                              <div>
                                <p className="text-xs font-bold text-slate-800 truncate">
                                  {notif.title}
                                </p>
                                <p className="text-xs font-bold text-slate-800 w-[200px]">
                                  {notif.message}
                                </p>
                                <span className="text-[10px] text-slate-400 font-medium shrink-0">
                                  {notif.time}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteNotification(notif.id);
                                  }}
                                  className="text-red-500 hover:text-red-700 transition justify-end"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-8 text-center flex flex-col items-center justify-center">
                        <span className="p-2.5 rounded-full bg-slate-50 text-slate-400 mb-2">
                          <Bell size={18} />
                        </span>
                        <p className="text-xs font-bold text-slate-700">All caught up!</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">No notifications found.</p>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  {/* <div className="p-3 border-t border-slate-100 bg-slate-50/50">
                    <button
                      onClick={() => {
                        setIsModalOpen(false);
                        navigate("/admin/notifications");
                      }}
                      className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                    >
                      See All Notifications
                    </button>
                  </div> */}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 px-2 py-1.5 bg-slate-100 rounded-lg transition-colors border border-slate-200 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-medium text-white text-sm uppercase">
                  {admin?.fullName ? admin.fullName.charAt(0) : "A"}
                </div>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-semibold text-slate-700 leading-none">{admin?.fullName || "Admin"}</span>
                  <span className="text-xs text-slate-500 mt-0.5 max-w-[120px] truncate">{admin?.email || "Super Admin"}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 cursor-pointer" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 overflow-hidden">
                  <Link
                    to="/admin/profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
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