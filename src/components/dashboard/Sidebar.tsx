"use client";

import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import { Users, CalendarCheck, Settings, LogOut, ArrowLeft, LayoutGrid, ClipboardList } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

const NAV_ITEMS = [
  { name: "General", icon: LayoutGrid, href: "/dashboard/teacher" },
  { name: "Applications", icon: ClipboardList, href: "/dashboard/teacher/applications", badge: true },
  { name: "Students", icon: Users, href: "/dashboard/teacher/students" },
  { name: "Mark Attendance", icon: CalendarCheck, href: "/dashboard/teacher/attendance" },
  { name: "Manage Students", icon: Settings, href: "/dashboard/teacher/manage" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    api.clearToken();
    router.push("/");
  };

  return (
    <div className="w-[280px] h-full bg-white border-r border-gray-100 flex flex-col pt-8 pb-6 shadow-sm z-10">
      <div className="px-8 mb-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <span className="text-white font-bold text-lg">T</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">TIFT</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} className="block relative">
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-emerald-50 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={cn(
                "relative flex items-center px-4 py-3 rounded-xl transition-colors duration-200",
                isActive ? "text-emerald-700 font-medium" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50/80"
              )}>
                <item.icon className={cn("w-5 h-5 mr-3", isActive ? "text-emerald-600" : "text-gray-400")} />
                <span className="flex-1">{item.name}</span>
                {item.badge && (
                  <span className="w-2 h-2 rounded-full bg-black shadow-sm" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="px-4 mt-auto space-y-4">
        <div className="mb-2">
          <ThemeToggle />
        </div>
        {/* Profile Card */}
        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <span className="text-emerald-700 font-semibold text-sm">RK</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">Mr. Rajesh Kumar</p>
            <p className="text-xs text-gray-500 truncate">Classes VI • IX</p>
          </div>
        </div>

        <div className="space-y-1">
          <button onClick={handleLogout} className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-red-600 rounded-xl hover:bg-red-50 transition-colors">
            <LogOut className="w-4 h-4 mr-3" />
            Logout
          </button>
          
          <Link href="/" className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-gray-500 rounded-xl hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-3" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
