import { LayoutDashboard, Building2, CalendarDays, Star, Settings, DollarSign, HardDrive, LifeBuoy, BarChart3, Mail } from "lucide-react";

export const adminSidebarMenu = [
  {
    title: "Overview",
    items: [
      {
        name: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      // {
      //   name: "Analytics",
      //   path: "/admin/analytics",
      //   icon: BarChart3,
      // },
      {
        name: "Revenue",
        path: "/admin/revenue",
        icon: DollarSign,
      },
    ],
  },
  {
    title: "Platform",
    items: [
      {
        name: "Studios",
        path: "/admin/studios",
        icon: Building2,
      },
      {
        name: "Events",
        path: "/admin/events",
        icon: CalendarDays,
      },
      {
        name: "Storage",
        path: "/admin/storage",
        icon: HardDrive,
      },
      // {
      //   name: "Support",
      //   path: "/admin/support",
      //   icon: LifeBuoy,
      // },
    ],
  },
  {
    title: "System",
    items: [
      {
        name: "Subscriptions",
        path: "/admin/plans",
        icon: Star,
      },
      {
        name: "Contact",
        path: "/admin/contact",
        icon: Mail,
      },
      {
        name: "Setting",
        path: "/admin/setting",
        icon: Settings,
      },
    ],
  },
];