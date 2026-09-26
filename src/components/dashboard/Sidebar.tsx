"use client";

import React from "react";
import { 
  LayoutGrid, 
  ClipboardList, 
  CalendarCheck, 
  Settings, 
  User 
} from "lucide-react";
import { DashboardSidebar, NavItem } from "./DashboardSidebar";

const TEACHER_NAV_ITEMS: NavItem[] = [
  { name: "General", icon: LayoutGrid, href: "/dashboard/teacher" },
  { name: "Applications", icon: ClipboardList, href: "/dashboard/teacher/applications", badge: true },
  { name: "Mark Attendance", icon: CalendarCheck, href: "/dashboard/teacher/attendance" },
  { name: "Manage Students", icon: Settings, href: "/dashboard/teacher/manage" },
  { name: "My Profile", icon: User, href: "/dashboard/teacher/profile" },
];

export function Sidebar() {
  return (
    <DashboardSidebar
      portalName="TIFT Management"
      portalSubtitle="Faculty Portal"
      navItems={TEACHER_NAV_ITEMS}
      defaultUser={{
        name: typeof window !== "undefined" ? sessionStorage.getItem("username") || "Teacher" : "Teacher",
        role: "Faculty Member",
      }}
    />
  );
}
