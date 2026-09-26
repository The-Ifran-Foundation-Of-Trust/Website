"use client";

import React from "react";
import { 
  LayoutDashboard, 
  User, 
  Image as ImageIcon 
} from "lucide-react";
import { api } from "@/lib/api";
import { DashboardSidebar, NavItem } from "./DashboardSidebar";

const STUDENT_NAV_ITEMS: NavItem[] = [
  { name: "General", icon: LayoutDashboard, href: "/dashboard/student" },
  { name: "Your Information", icon: User, href: "/dashboard/student/info" },
  { name: "Image Stats", icon: ImageIcon, href: "/dashboard/student/stats" },
];

export function StudentSidebar() {
  const fetchStudentProfile = async () => {
    try {
      const data: any = await api.getStudentProfile();
      return {
        name: data?.name || data?.username || "Student User",
        class: data?.class || "Active Student",
        role: "Enrolled Student",
      };
    } catch {
      return {
        name: typeof window !== "undefined" ? sessionStorage.getItem("username") || "Student User" : "Student User",
        class: "Active Student",
        role: "Enrolled Student",
      };
    }
  };

  return (
    <DashboardSidebar
      portalName="Student Portal"
      portalSubtitle="Academic Center"
      navItems={STUDENT_NAV_ITEMS}
      defaultUser={{
        name: typeof window !== "undefined" ? sessionStorage.getItem("username") || "Student User" : "Student User",
        role: "Enrolled Student",
      }}
      onFetchProfile={fetchStudentProfile}
    />
  );
}
