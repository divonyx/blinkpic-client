import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { adminSidebarMenu } from "./SidebarMenu";

function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const menuItems = adminSidebarMenu;

  return (
    <aside
      className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-slate-950 text-white border-r border-slate-800 flex flex-col transition-all duration-300 shrink-0 ${collapsed ? "-translate-x-full lg:translate-x-0 lg:w-20 w-64" : "translate-x-0 w-64"
        }`}
    >
      {/* Logo */}
      <div className="h-20 border-b border-slate-800 flex items-center px-5 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-lg shrink-0">
          B
        </div>

        {!collapsed && (
          <div className="ml-3">
            <h1 className="font-bold text-lg">
              BlinkPic
            </h1>

            <p className="text-xs text-slate-400">
              Platform
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {menuItems.map((group) => (
          <div key={group.title} className="mb-6">
            {!collapsed && (
              <p className="text-xs uppercase tracking-wider text-slate-500 px-3 mb-3">
                {group.title}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                const isActive =
                  location.pathname === item.path;

                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => {
                      if (window.innerWidth < 1024 && setCollapsed) {
                        setCollapsed(true);
                      }
                    }}
                    className={`relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${isActive
                      ? "bg-indigo-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-white" />
                    )}

                    <Icon size={20} className="shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-sm font-medium">
                          {item.name}
                        </span>

                        {item.badge && (
                          <span className="px-2 py-0.5 rounded-full text-xs bg-white/20">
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
      </nav>
    </aside>
  );
}

export default Sidebar;