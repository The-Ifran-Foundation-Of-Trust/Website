"use client";

import { ThemeToggle } from "@/components/ThemeToggle";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { 
  LayoutDashboard, 
  User, 
  Image as ImageIcon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

const NAV_ITEMS = [
  { name: "General", icon: LayoutDashboard, href: "/dashboard/student" },
  { name: "Your Information", icon: User, href: "/dashboard/student/info" },
  { name: "Image Stats", icon: ImageIcon, href: "/dashboard/student/stats" },
];

export function StudentSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userName, setUserName] = useState("Loading...");
  const [userClass, setUserClass] = useState("");

  useEffect(() => {
    api.getStudentInfo().then(data => {
      setUserName(data.name || "Student");
      setUserClass(data.class || "");
    }).catch(() => {
      setUserName("Student User");
    });
  }, []);

  const handleLogout = () => {
    api.clearToken();
    router.push("/");
  };

  return (
    <>
      {/* Mobile Hamburger */}
      <button 
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-white dark:bg-gray-900 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-300"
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

      <motion.aside
        animate={{ width: isCollapsed && typeof window !== 'undefined' && window.innerWidth >= 768 ? 80 : 280 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn(
          "h-screen bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-r border-gray-100 dark:border-gray-700 flex flex-col relative z-50 flex-shrink-0 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] fixed md:static top-0 left-0 transition-transform duration-300",
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="p-6 flex items-center justify-between border-b border-gray-100/50">
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="flex items-center space-x-3"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-200">
                  <span className="text-white font-bold text-xl">S</span>
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 dark:from-white to-gray-600 dark:to-gray-300 tracking-tight">
                  Student
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden md:block p-2 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all",
              isCollapsed ? "mx-auto w-10 h-10 flex items-center justify-center" : ""
            )}
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          
          <button className="md:hidden text-gray-400" onClick={() => setIsMobileOpen(false)} aria-label="Close mobile sidebar">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 px-4 py-8 overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col justify-between">
          <nav className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.name} href={item.href} prefetch={true} onClick={() => setIsMobileOpen(false)}>
                  <div className={cn(
                    "group flex items-center px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 cursor-pointer relative",
                    isActive ? "bg-emerald-500 shadow-md shadow-emerald-200" : "hover:bg-gray-50/80 dark:hover:bg-gray-800/80",
                    isCollapsed ? "justify-center" : "justify-start"
                  )} title={isCollapsed ? item.name : undefined}>
                    <item.icon className={cn("w-5 h-5 shrink-0 transition-colors", isActive ? "text-white" : "text-gray-400 group-hover:text-emerald-600", !isCollapsed && "mr-3")} />
                    {(!isCollapsed || (typeof window !== 'undefined' && window.innerWidth < 768)) && (
                      <span className={cn(isActive ? "text-white font-semibold" : "text-gray-600 dark:text-gray-300")}>
                        {item.name}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Theme Toggle */}
          <div className={cn("px-4", isCollapsed ? "hidden" : "block")}>
            <ThemeToggle />
          </div>

          {/* Student Profile Card */}
          <div className="mt-8 space-y-3">
            <div className={cn(
              "bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 transition-all duration-300",
              isCollapsed ? "items-center flex flex-col" : "flex flex-col"
            )}>
              <div className={cn("flex items-center w-full", isCollapsed ? "justify-center mb-0" : "mb-4")}>
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 border border-emerald-200">
                  <span className="text-emerald-700 font-bold text-sm">{userName.charAt(0)}</span>
                </div>
                {!isCollapsed && (
                  <div className="ml-3 overflow-hidden">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{userName}</p>
                    <p className="text-xs font-medium text-emerald-600">{userClass}</p>
                  </div>
                )}
              </div>

              {!isCollapsed && (
                <div className="space-y-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-emerald-600 transition-colors"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </button>
                  <button
                    onClick={() => router.push("/")}
                    className="w-full flex items-center justify-center px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-3 h-3 mr-1" />
                    Back to Landing
                  </button>
                </div>
              )}
            </div>
            
            {isCollapsed && (
              <button
                onClick={handleLogout}
                className="hidden md:flex w-full items-center justify-center p-3 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}
