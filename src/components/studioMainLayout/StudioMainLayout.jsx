import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import billingServices from "../redux/services/studioServices/billiingServices";

const StudioMainLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(window.innerWidth < 1024);
    const [checkingSubscription, setCheckingSubscription] = useState(true);
    const [hasActiveSubscription, setHasActiveSubscription] = useState(false);

    useEffect(() => {
        const studioToken = localStorage.getItem("studioToken");
        if (!studioToken) {
            navigate("/login");
            return;
        }

        const checkSubscription = async () => {
            try {
                const res = await billingServices.getCurrentPlan();
                if (res?.success) {
                    const studio = res.data.studio;
                    const hasActive = !!(
                        studio.subscriptionPlan &&
                        studio.subscriptionStartDate &&
                        studio.subscriptionEndDate &&
                        new Date() <= new Date(studio.subscriptionEndDate)
                    );

                    setHasActiveSubscription(hasActive);

                    if (!hasActive) {
                        const allowedPaths = ["/billing", "/profile"];
                        const currentPath = location.pathname;
                        const isAllowed = allowedPaths.some(
                            (p) => currentPath === p || currentPath.startsWith(p + "/")
                        );
                        if (!isAllowed) {
                            navigate("/billing");
                        }
                    }
                }
            } catch (err) {
                console.error("Subscription validation failed:", err);
            } finally {
                setCheckingSubscription(false);
            }
        };

        checkSubscription();

        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setCollapsed(true);
            } else {
                setCollapsed(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [navigate, location.pathname]);

    if (checkingSubscription) {
        return (
            <div className="flex h-screen w-full bg-[#faf4ed] items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-rose-500"></div>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-full bg-[#faf4ed] overflow-hidden relative">
            {!collapsed && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden transition-all duration-300"
                    onClick={() => setCollapsed(true)}
                />
            )}

            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                hasActiveSubscription={hasActiveSubscription}
            />

            <div className="flex-1 flex flex-col h-full overflow-hidden">

                <Header showSearch={false} collapsed={collapsed} setCollapsed={setCollapsed} />

                <main className="flex-1 overflow-y-auto ">
                    <div className=" mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default StudioMainLayout;