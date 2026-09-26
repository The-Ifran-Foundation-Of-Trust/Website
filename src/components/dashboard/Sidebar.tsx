"use client";

import React, { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import { Users, CalendarCheck, Settings, LogOut, ArrowLeft, LayoutGrid, ClipboardList, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

const NAV_ITEMS = [
  { name: "General", icon: LayoutGrid, href: "/dashboard/teacher" },
  { name: "Applications", icon: ClipboardList, href: "/dashboard/teacher/applications", badge: true },
  { name: "Mark Attendance", icon: CalendarCheck, href: "/dashboard/teacher/attendance" },
  { name: "Manage Students", icon: Settings, href: "/dashboard/teacher/manage" },
  { name: "My Profile", icon: User, href: "/dashboard/teacher/profile" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [username, setUsername] = useState<string>(() => typeof window !== 'undefined' ? sessionStorage.getItem('username') || 'Teacher' : 'Teacher');
  const [role, setRole] = useState<string>(() => typeof window !== 'undefined' ? sessionStorage.getItem('role') || 'Teacher' : 'Teacher');

  return (
    <>
      {/* Mobile Hamburger */}
      <button 
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-white dark:bg-[#0b1120] rounded-xl shadow-md border border-gray-100 dark:border-slate-800 text-gray-700 dark:text-slate-200"
      >
        <LayoutGrid className="w-6 h-6" />
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "h-full bg-white dark:bg-[#0b1120] border-r border-gray-100 dark:border-slate-800 flex flex-col pt-8 pb-6 shadow-sm z-50 fixed md:static top-0 left-0 transition-transform duration-300 w-[280px]",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="px-8 mb-10 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">T</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">TIFT</span>
          </div>
          <button className="md:hidden text-gray-400 hover:text-gray-600 dark:hover:text-white" onClick={() => setIsMobileOpen(false)}>
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className="block relative" onClick={() => setIsMobileOpen(false)}>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-500/25 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <div className={cn(
                  "relative flex items-center px-4 py-3 rounded-xl transition-colors duration-200",
                  isActive ? "text-emerald-700 dark:text-emerald-300 font-semibold" : "text-gray-600 dark:text-slate-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:bg-emerald-50/60 dark:hover:bg-slate-800/60"
                )}>
                  <item.icon className={cn("w-5 h-5 mr-3", isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-slate-500")} />
                  <span className="flex-1">{item.name}</span>
                  {item.badge && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600 shadow-sm" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 mt-auto space-y-4 pt-4 border-t border-gray-100 dark:border-slate-800">
          <div className="mb-2">
            <ThemeToggle />
          </div>
          {/* Profile Card */}
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                {username.substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{username}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{role}</p>
            </div>
          </div>

          <div className="space-y-1">
            <button 
              onClick={() => {
                api.clearToken();
                router.push("/");
              }}
              className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Logout
            </button>
            
            <Link href="/" className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-gray-500 dark:text-slate-400 rounded-xl hover:bg-emerald-50/60 dark:hover:bg-slate-800/60 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-3" />
              Back to Home
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
