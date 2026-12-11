import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useSelector } from "react-redux";

const MainLayout = () => {
    const navigate = useNavigate();
    const { token } = useSelector((state) => state.adminAuth);
    const [collapsed, setCollapsed] = useState(window.innerWidth < 1024);

    useEffect(() => {
        if (!token) {
            navigate("/admin/login");
        }

        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setCollapsed(true);
            } else {
                setCollapsed(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [navigate, token]);

    return (
        <div className="flex h-screen w-full bg-slate-50 overflow-hidden relative">
            {!collapsed && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden transition-all duration-300"
                    onClick={() => setCollapsed(true)}
                />
            )}

            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />

            <div className="flex-1 flex flex-col h-full overflow-hidden">

                <Header
                    showSearch={false}
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                />

                <main className="flex-1 overflow-y-auto ">
                    <div className=" mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default MainLayout;