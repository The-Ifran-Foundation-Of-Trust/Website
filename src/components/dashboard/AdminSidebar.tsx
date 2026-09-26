"use client";

import { ThemeToggle } from "@/components/ThemeToggle";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  Library, 
  GraduationCap, 
  Clock, 
  Bell, 
  ShieldCheck, 
  LogOut, 
  ArrowLeft 
} from "lucide-react";

const navItems = [
  { name: "General", href: "/dashboard/admin", icon: LayoutDashboard },
  { name: "Manage Students", href: "/dashboard/admin/students", icon: Users },
  { name: "Manage Library Students", href: "/dashboard/admin/library-students", icon: Library },
  { name: "Manage Teachers", href: "/dashboard/admin/teachers", icon: GraduationCap },
  { name: "Library Attendance", href: "/dashboard/admin/library-attendance", icon: Clock },
  { name: "Announcements", href: "/dashboard/admin/announcements", icon: Bell },
  { name: "Applications", href: "/dashboard/admin/verification", icon: ShieldCheck },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userName, setUserName] = useState("System Admin");

  return (
    <>
      {/* Mobile Hamburger */}
      <button 
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-white rounded-xl shadow-md border border-gray-100 text-gray-700"
      >
        <LayoutDashboard className="w-6 h-6" />
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`h-screen w-72 bg-white dark:bg-[#0b1120] border-r border-gray-100 dark:border-slate-800 flex flex-col z-50 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] flex-shrink-0 fixed md:static top-0 left-0 transition-transform duration-300 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Admin Center</h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 uppercase tracking-wider font-medium">Enterprise Management</p>
          </div>
          <button className="md:hidden text-gray-400 hover:text-gray-600 dark:hover:text-white" onClick={() => setIsMobileOpen(false)}>
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} onClick={() => setIsMobileOpen(false)}>
                <span
                  className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                    isActive
                      ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/50 font-semibold border border-emerald-200/50 dark:border-emerald-500/25"
                      : "text-gray-600 dark:text-slate-400 hover:bg-emerald-50/60 dark:hover:bg-slate-800/60 hover:text-emerald-800 dark:hover:text-emerald-300"
                  }`}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="admin-active-nav"
                      className="absolute left-0 w-1.5 h-6 bg-emerald-600 dark:bg-emerald-500 rounded-r-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <item.icon
                    className={`mr-3 h-5 w-5 ${
                      isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                    }`}
                  />
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Profile Card Bottom Section */}
        <div className="mt-auto p-4 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/60 space-y-3">
          <div className="px-1">
            <ThemeToggle />
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-slate-800 mb-2 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{userName}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate">Administrator</p>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button 
              onClick={() => router.push("/")}
              className="flex-1 flex items-center justify-center px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-emerald-50/60 dark:hover:bg-slate-700 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Home
            </button>
            <button 
              onClick={() => {
                api.clearToken();
                router.push("/");
              }}
              className="flex-1 flex items-center justify-center px-3 py-2 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
