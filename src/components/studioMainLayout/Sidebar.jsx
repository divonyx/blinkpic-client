import { Link, useLocation } from "react-router-dom";
import { studioSidebarMenu } from "./SidebarMenu";
import { Lock } from "lucide-react";

function Sidebar({ collapsed, setCollapsed, hasActiveSubscription }) {
  const location = useLocation();

  const menuItems = studioSidebarMenu;

  return (
    <aside
      className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white text-slate-700 border-r border-rose-100/50 flex flex-col transition-all duration-300 shrink-0 ${collapsed ? "-translate-x-full lg:translate-x-0 lg:w-20 w-64" : "translate-x-0 w-64"
        }`}
    >
      <div className="h-20 flex items-center justify-between px-4 border-b border-rose-100/50 shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-lg flex items-center justify-center shadow-md shadow-rose-500/10 text-white">
              <span className="font-bold text-lg">B</span>
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-none bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 bg-clip-text text-transparent">BlinkPic</h1>
              <p className="text-[10px] uppercase tracking-wider font-bold text-rose-400/80 mt-1">Platform</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-lg flex items-center justify-center shadow-md shadow-rose-500/10 text-white">
              <span className="font-bold text-lg">B</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-6 custom-scrollbar">
        <div className="px-3 space-y-6">
          {menuItems.map((group, idx) => (
            <div key={idx}>
              {!collapsed && (
                <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  {group.title}
                </h3>
              )}
              <div className="space-y-1">
                {group.items.map((item, itemIdx) => {
                  const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                  const isItemAllowed = item.path === "/billing" || item.path === "/profile";
                  const isDisabled = !hasActiveSubscription && !isItemAllowed;

                  return (
                    <Link
                      key={itemIdx}
                      to={isDisabled ? "/billing" : item.path}
                      onClick={() => {
                        if (window.innerWidth < 1024 && setCollapsed) {
                          setCollapsed(true);
                        }
                      }}
                      className={`relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${isDisabled
                        ? "opacity-50 cursor-not-allowed text-slate-400"
                        : isActive
                          ? "bg-gradient-to-r from-amber-400 to-rose-500 text-white shadow-md shadow-rose-500/10"
                          : "text-slate-600 hover:bg-rose-50/50 hover:text-rose-600"
                        }`}
                      title={isDisabled ? "Subscription Required" : (collapsed ? item.name : "")}
                    >
                      {isActive && !isDisabled && (
                        <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-white" />
                      )}

                      {isDisabled ? (
                        <Lock size={20} className="shrink-0 text-slate-400" />
                      ) : (
                        <item.icon size={20} className="shrink-0" />
                      )}

                      {!collapsed && (
                        <>
                          <span className="flex-1 font-medium text-sm">
                            {item.name}
                          </span>

                          {isDisabled && (
                            <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                              Locked
                            </span>
                          )}

                          {item.badge && !isDisabled && (
                            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-medium">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;