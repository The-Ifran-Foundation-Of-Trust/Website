"use client";

import React from "react";
import { 
  LayoutDashboard, 
  Users, 
  Megaphone, 
  User 
} from "lucide-react";
import { DashboardSidebar, NavItem } from "./DashboardSidebar";

const LIBRARY_NAV_ITEMS: NavItem[] = [
  { name: "General", href: "/dashboard/library", icon: LayoutDashboard },
  { name: "Leaderboard", href: "/dashboard/library/students", icon: Users },
  { name: "Announcements", href: "/dashboard/library/announcements", icon: Megaphone },
  { name: "My Profile", href: "/dashboard/library/profile", icon: User },
];

export function LibrarySidebar() {
  return (
    <DashboardSidebar
      portalName="Library Lounge"
      portalSubtitle="Student Reading Hub"
      navItems={LIBRARY_NAV_ITEMS}
      defaultUser={{
        name: typeof window !== "undefined" ? sessionStorage.getItem("username") || "Library Student" : "Library Student",
        role: "Library Member",
      }}
    />
  );
}
