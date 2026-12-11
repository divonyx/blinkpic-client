import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import Studios from "../pages/studios/Studios";
import StudioDetails from "../pages/studios/StudioDetails";
import Events from "../pages/events/Events";
import EventDetails from "../pages/events/EventDetails";
import StudioLogin from "../pages/auth/StudioLogin";
import StudioRegister from "../pages/auth/StudioRegister";
import StudioForgotPassword from "../pages/auth/StudioForgotPassword";
import StudioDashboard from "../studio/dashboard/StudioDashboard";
import StudioEvents from "../studio/events/Events";
import StudioEventDetails from "../studio/events/StudioEventDetails/StudioEventDetails";
import Profile from "../pages/auth/Profile";
import StudioProfile from "../pages/auth/StudioProfile";
import StudioAddEvent from "../studio/events/AddEvent";

import MainLayout from "../MainLayout/MainLayout";
import StudioMainLayout from "../studioMainLayout/StudioMainLayout";
import Setting from "../pages/setting/Setting";
import StudioSetting from "../studio/settings/Settings";
import Gallery from "../studio/gallery/Gallery";
import Analytics from "../studio/analytics/Analytics";
import Billing from "../studio/billing/Billing";
import Revenue from "../pages/revenue/Revenue";
import Storage from "../pages/storage/Storage";
import Plans from "../pages/plans/Plans";
import Support from "../pages/support/Support";
import AdminAnalytics from "../pages/analytics/Analytics";
import Notifications from "../pages/notifications/Notifications";
import AdminForgotPassword from "../pages/auth/AdminForgotPassword";
import PublicLayout from "../publicLayout/PublicLayout";
import LandingPage from "../pages/public/LandingPage";
import PublicGallery from "../public/PublicGallery";
import Contact from "../pages/contact/Contact";


const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Layout Routes */}
                <Route path="/" element={<PublicLayout />}>
                    <Route index element={<LandingPage />} />
                </Route>

                {/* Public Routes */}
                <Route path="/login" element={<StudioLogin />} />
                <Route path="/register" element={<StudioRegister />} />
                <Route path="/forgot-password" element={<StudioForgotPassword />} />
                <Route path="/admin/login" element={<Login />} />
                <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
                <Route path="/gallery/:id" element={<PublicGallery />} />

                {/* Studio Panel Routes (Root) */}
                <Route path="/" element={<StudioMainLayout />}>
                    <Route path="dashboard" element={<StudioDashboard />} />
                    <Route path="events" element={<StudioEvents />} />
                    <Route path="events/add" element={<StudioAddEvent />} />
                    <Route path="events/edit/:id" element={<StudioAddEvent />} />
                    <Route path="events/:id" element={<StudioEventDetails />} />
                    <Route path="gallery" element={<Gallery />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="billing" element={<Billing />} />
                    <Route path="settings" element={<StudioSetting />} />
                    <Route path="profile" element={<StudioProfile />} />
                </Route>

                {/* Admin Panel Routes */}
                <Route path="/admin" element={<MainLayout />}>
                    <Route index element={<Navigate to="/admin/dashboard" />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="studios" element={<Studios />} />
                    <Route path="studios/:id" element={<StudioDetails />} />
                    <Route path="events" element={<Events />} />
                    <Route path="events/:id" element={<EventDetails />} />
                    <Route path="setting" element={<Setting />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="revenue" element={<Revenue />} />
                    <Route path="storage" element={<Storage />} />
                    <Route path="plans" element={<Plans />} />
                    <Route path="support" element={<Support />} />
                    <Route path="analytics" element={<AdminAnalytics />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="contact" element={<Contact />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;
