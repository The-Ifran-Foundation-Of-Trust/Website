"use client";

import React from "react";
import { 
  LayoutDashboard, 
  Users, 
  Library, 
  GraduationCap, 
  Clock, 
  Bell, 
  ShieldCheck 
} from "lucide-react";
import { DashboardSidebar, NavItem } from "./DashboardSidebar";

const ADMIN_NAV_ITEMS: NavItem[] = [
  { name: "General", href: "/dashboard/admin", icon: LayoutDashboard },
  { name: "Manage Students", href: "/dashboard/admin/students", icon: Users },
  { name: "Manage Library Students", href: "/dashboard/admin/library-students", icon: Library },
  { name: "Manage Teachers", href: "/dashboard/admin/teachers", icon: GraduationCap },
  { name: "Library Attendance", href: "/dashboard/admin/library-attendance", icon: Clock },
  { name: "Announcements", href: "/dashboard/admin/announcements", icon: Bell },
  { name: "Applications", href: "/dashboard/admin/verification", icon: ShieldCheck, badge: true },
];

export function AdminSidebar() {
  return (
    <DashboardSidebar
      portalName="Admin Center"
      portalSubtitle="Enterprise Management"
      navItems={ADMIN_NAV_ITEMS}
      defaultUser={{
        name: typeof window !== "undefined" ? sessionStorage.getItem("username") || "System Admin" : "System Admin",
        role: "Administrator",
      }}
    />
  );
}
