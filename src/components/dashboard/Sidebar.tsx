"use client";

import React, { useState, useEffect } from "react";
import { 
  LayoutGrid, 
  ClipboardList, 
  CalendarCheck, 
  Settings, 
  User 
} from "lucide-react";
import { DashboardSidebar, NavItem } from "./DashboardSidebar";
import { api } from "@/lib/api";

export function Sidebar() {
  const [hasPendingApps, setHasPendingApps] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.getTeacherVerifications()
      .then((apps) => {
        if (isMounted && Array.isArray(apps)) {
          setHasPendingApps(apps.length > 0);
        }
      })
      .catch(() => {
        if (isMounted) setHasPendingApps(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const navItems: NavItem[] = [
    { name: "General", icon: LayoutGrid, href: "/dashboard/teacher" },
    { name: "Applications", icon: ClipboardList, href: "/dashboard/teacher/applications", badge: hasPendingApps },
    { name: "Mark Attendance", icon: CalendarCheck, href: "/dashboard/teacher/attendance" },
    { name: "Manage Students", icon: Settings, href: "/dashboard/teacher/manage" },
    { name: "My Profile", icon: User, href: "/dashboard/teacher/profile" },
  ];

  return (
    <DashboardSidebar
      portalName="TIFT Management"
      portalSubtitle="Faculty Portal"
      navItems={navItems}
      defaultUser={{
        name: "Teacher",
        role: "Faculty Member",
      }}
    />
  );
}
