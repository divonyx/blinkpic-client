import {
  LayoutDashboard,
  CalendarDays,
  Images,
  BarChart3,
  CreditCard,
  Settings
} from "lucide-react";

export const studioSidebarMenu = [
  {
    title: "Main",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Events",
        path: "/events",
        icon: CalendarDays,
      },
      {
        name: "Gallery",
        path: "/gallery",
        icon: Images,
      }
    ],
  },
  {
    title: "Intelligence",
    items: [
      {
        name: "Analytics",
        path: "/analytics",
        icon: BarChart3,
      }
    ],
  },
  {
    title: "Account",
    items: [
      {
        name: "Billing",
        path: "/billing",
        icon: CreditCard,
      },
      // {
      //   name: "Settings",
      //   path: "/settings",
      //   icon: Settings,
      // },
    ],
  },
];
