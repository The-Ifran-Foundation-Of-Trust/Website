"use client";

import React, { useState, useEffect } from "react";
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
import { api } from "@/lib/api";

export function AdminSidebar() {
  const [hasPendingApps, setHasPendingApps] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.getPendingVerifications()
      .then((reqs) => {
        if (isMounted && Array.isArray(reqs)) {
          setHasPendingApps(reqs.length > 0);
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
    { name: "General", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Manage Students", href: "/dashboard/admin/students", icon: Users },
    { name: "Manage Library Students", href: "/dashboard/admin/library-students", icon: Library },
    { name: "Manage Teachers", href: "/dashboard/admin/teachers", icon: GraduationCap },
    { name: "Library Attendance", href: "/dashboard/admin/library-attendance", icon: Clock },
    { name: "Announcements", href: "/dashboard/admin/announcements", icon: Bell },
    { name: "Applications", href: "/dashboard/admin/verification", icon: ShieldCheck, badge: hasPendingApps },
  ];

  return (
    <DashboardSidebar
      portalName="Admin Center"
      portalSubtitle="Enterprise Management"
      navItems={navItems}
      defaultUser={{
        name: "System Admin",
        role: "Administrator",
      }}
    />
  );
}
