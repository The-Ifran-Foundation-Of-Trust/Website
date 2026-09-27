"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { 
  ChevronLeft, 
  Menu, 
  X, 
  LogOut, 
  ArrowLeft, 
  LucideIcon 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AboutDevelopersModal } from "./AboutDevelopersModal";

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: boolean;
}

export interface DashboardSidebarProps {
  portalName: string;
  portalSubtitle?: string;
  navItems: NavItem[];
  defaultUser?: {
    name: string;
    role: string;
    badge?: string;
  };
  onFetchProfile?: () => Promise<{ name: string; role?: string; class?: string } | null>;
}

export function DashboardSidebar({
  portalName,
  portalSubtitle,
  navItems,
  defaultUser = { name: "User", role: "Member" },
  onFetchProfile,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();

  // Mounted state to eliminate client-server hydration mismatch
  const [isMounted, setIsMounted] = useState(false);

  // Collapsed state for desktop (starts false to ensure matching SSR/client initial HTML)
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync saved collapse preference safely after hydration
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("tift_sidebar_collapsed");
        if (saved === "true") {
          setIsCollapsed(true);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Mobile drawer open state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // About Developers modal state
  const [isAboutDevsOpen, setIsAboutDevsOpen] = useState(false);

  // User details state
  const [user, setUser] = useState({
    name: defaultUser.name,
    role: defaultUser.role,
    subtitle: defaultUser.badge || "",
  });

  // Persist collapse preference
  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("tift_sidebar_collapsed", String(next));
      }
      return next;
    });
  };

  // Close mobile drawer on route change or ESC key
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileOpen) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  // Load user profile if handler provided, or from session
  useEffect(() => {
    if (onFetchProfile) {
      onFetchProfile().then((data) => {
        if (data) {
          setUser({
            name: data.name || defaultUser.name,
            role: data.role || defaultUser.role,
            subtitle: data.class || defaultUser.badge || "",
          });
        }
      }).catch(() => {});
    } else if (typeof window !== "undefined") {
      const storedUser = sessionStorage.getItem("username");
      const storedRole = sessionStorage.getItem("role");
      if (storedUser) {
        setUser((prev) => ({
          ...prev,
          name: storedUser,
          role: storedRole || prev.role,
        }));
      }
    }
  }, [defaultUser.badge, defaultUser.name, defaultUser.role, onFetchProfile]);

  const handleLogout = () => {
    api.clearToken();
    router.push("/");
  };

  const getInitials = (name: string) => {
    if (!name) return "T";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const isDark = theme === "dark";

  return (
    <>
      {/* Mobile Hamburger Toggle Button */}
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="Open navigation menu"
        className="md:hidden fixed top-4 left-4 z-40 p-2.5 rounded-xl bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-md shadow-md border border-gray-200/80 dark:border-slate-800 text-gray-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "h-screen bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-md border-r border-gray-200/80 dark:border-slate-800/90 flex flex-col z-50 flex-shrink-0 transition-all duration-300 ease-in-out fixed md:static top-0 left-0",
          isCollapsed ? "md:w-[84px]" : "md:w-[270px]",
          isMobileOpen ? "w-[285px] sm:w-[290px] translate-x-0 shadow-2xl" : "w-[285px] sm:w-[290px] -translate-x-full md:translate-x-0"
        )}
      >
        {/* Header: Logo, Portal Title & Collapse Toggle */}
        <div className={cn(
          "h-18 py-4 flex items-center border-b border-gray-100 dark:border-slate-800/80 relative transition-all duration-300",
          isCollapsed ? "px-2.5 justify-between" : "px-4 justify-between"
        )}>
          <div className={cn("flex items-center min-w-0 transition-all duration-300", isCollapsed ? "gap-2" : "gap-3")}>
            {/* Real TIFT Project Logo Asset */}
            <div className="w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0 bg-white/70 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-800/80 p-0.5 shadow-sm">
              <Image
                src="/tift_logo.png"
                alt="TIFT Logo"
                width={32}
                height={32}
                className="w-full h-full object-contain"
                style={{ width: "auto", height: "auto" }}
                priority
              />
            </div>

            {/* Portal Labels (Hidden on desktop collapsed) */}
            <div
              className={cn(
                "overflow-hidden transition-all duration-200",
                isCollapsed ? "md:hidden" : "block min-w-0"
              )}
            >
              <h2 className="text-sm font-bold tracking-tight text-gray-900 dark:text-white truncate">
                {portalName}
              </h2>
              {portalSubtitle && (
                <p className="text-[10px] uppercase tracking-wider font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                  {portalSubtitle}
                </p>
              )}
            </div>
          </div>

          {/* Desktop Arrow Toggle Button - Fully inside sidebar header */}
          <button
            type="button"
            onClick={toggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg border border-gray-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 text-gray-400 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-400 dark:hover:border-emerald-500/60 shadow-sm transition-all duration-200 flex-shrink-0"
          >
            <ChevronLeft
              className={cn(
                "w-4 h-4 transition-transform duration-250 ease-out",
                isCollapsed && "rotate-180"
              )}
            />
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close menu"
            className="md:hidden p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation List with Enhanced Option Spacing */}
        <nav className="flex-1 px-3.5 py-4 space-y-2.5 md:space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <div key={item.href} className="relative group">
                <Link
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    "flex items-center rounded-xl transition-all duration-200 relative",
                    isCollapsed ? "md:justify-center md:h-11 md:w-11 md:mx-auto" : "px-3.5 py-3 md:py-2.5 gap-3.5",
                    isActive
                      ? "bg-emerald-50 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-300 font-semibold border-l-2 border-emerald-600 dark:border-emerald-400 shadow-sm"
                      : "text-gray-600 dark:text-slate-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-slate-800/60"
                  )}
                >
                  <div className="relative flex-shrink-0 flex items-center justify-center">
                    <Icon
                      className={cn(
                        "w-5 h-5 transition-colors duration-200",
                        isActive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-gray-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                      )}
                    />
                    {/* Collapsed dot indicator */}
                    {item.badge && isCollapsed && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0b1120] transition-transform duration-200 scale-100" />
                    )}
                  </div>

                  {/* Item Text */}
                  <span
                    className={cn(
                      "text-sm tracking-tight truncate flex-1 transition-all duration-200",
                      isCollapsed ? "md:hidden" : "block"
                    )}
                  >
                    {item.name}
                  </span>

                  {/* Expanded Active / Notification Badge (Subtle entrance, no constant ping) */}
                  {item.badge && !isCollapsed && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm flex-shrink-0 transition-transform duration-200 scale-100" />
                  )}
                </Link>

                {/* Collapsed Tooltip on Hover */}
                {isCollapsed && (
                  <div className="hidden md:block pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-gray-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                    {item.name}
                    {item.badge && " • Active"}
                  </div>
                )}
              </div>
            );
          })}

          {/* About Developers Option with Hammer Emoji */}
          <div className="relative group pt-1">
            <button
              type="button"
              onClick={() => {
                setIsMobileOpen(false);
                setIsAboutDevsOpen(true);
              }}
              aria-label="About Developers"
              className={cn(
                "flex items-center rounded-xl transition-all duration-200 w-full text-left relative",
                isCollapsed ? "md:justify-center md:h-11 md:w-11 md:mx-auto" : "px-3.5 py-3 md:py-2.5 gap-3.5",
                "text-gray-600 dark:text-slate-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-slate-800/60"
              )}
            >
              <div className="relative flex-shrink-0 flex items-center justify-center">
                <span className="text-base select-none leading-none" role="img" aria-label="Developers">
                  🛠️
                </span>
              </div>

              {/* Item Text */}
              <span
                className={cn(
                  "text-sm font-medium tracking-tight truncate flex-1 transition-all duration-200",
                  isCollapsed ? "md:hidden" : "block"
                )}
              >
                About Developers
              </span>
            </button>

            {/* Collapsed Tooltip on Hover */}
            {isCollapsed && (
              <div className="hidden md:block pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-gray-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                About Developers 🛠️
              </div>
            )}
          </div>
        </nav>

        {/* Footer Area: Theme Toggle, Profile Card & Logout */}
        <div className="p-3.5 border-t border-gray-100 dark:border-slate-800/80 space-y-3 mt-auto">
          {/* Theme Toggle Area */}
          <div className="relative group">
            <div className={cn(isCollapsed ? "flex justify-center" : "px-1")}>
              <ThemeToggle variant={isCollapsed ? "icon" : "full"} />
            </div>

            {/* Theme Tooltip in Collapsed Mode */}
            {isCollapsed && (
              <div className="hidden md:block pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-gray-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                {isDark ? "Switch to Light mode" : "Switch to Dark mode"}
              </div>
            )}
          </div>

          {/* User Profile Card */}
          <div className="relative group">
            <div
              className={cn(
                "rounded-xl border border-gray-200/70 dark:border-slate-800/90 bg-gray-50/80 dark:bg-slate-900/60 transition-all duration-200",
                isCollapsed ? "md:p-2 md:flex md:justify-center" : "p-3 flex items-center gap-3"
              )}
            >
              <div 
                suppressHydrationWarning
                className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center flex-shrink-0 text-emerald-700 dark:text-emerald-300 font-bold text-xs tracking-tight"
              >
                {getInitials(isMounted ? user.name : defaultUser.name)}
              </div>

              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p 
                    suppressHydrationWarning 
                    className="text-xs font-bold text-gray-900 dark:text-white truncate"
                  >
                    {isMounted ? user.name : defaultUser.name}
                  </p>
                  <p 
                    suppressHydrationWarning 
                    className="text-[11px] text-gray-500 dark:text-slate-400 truncate"
                  >
                    {isMounted ? (user.subtitle || user.role) : (defaultUser.badge || defaultUser.role)}
                  </p>
                </div>
              )}
            </div>

            {/* Profile Tooltip in Collapsed Mode */}
            {isCollapsed && (
              <div className="hidden md:block pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-lg bg-gray-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                <span suppressHydrationWarning className="font-bold block">{isMounted ? user.name : defaultUser.name}</span>
                <span suppressHydrationWarning className="text-[10px] text-emerald-400">{isMounted ? (user.subtitle || user.role) : (defaultUser.badge || defaultUser.role)}</span>
              </div>
            )}
          </div>

          {/* Logout Action */}
          <div className="relative group">
            <button
              type="button"
              onClick={handleLogout}
              className={cn(
                "w-full rounded-xl flex items-center text-xs font-medium text-gray-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors duration-200",
                isCollapsed ? "md:justify-center md:h-10 md:w-11 md:mx-auto" : "px-3.5 py-3 md:py-2.5 gap-3"
              )}
            >
              <LogOut className="w-4 h-4 flex-shrink-0 text-gray-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" />
              <span className={cn(isCollapsed ? "md:hidden" : "block")}>Logout</span>
            </button>

            {isCollapsed && (
              <div className="hidden md:block pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-gray-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                Logout
              </div>
            )}
          </div>

          {/* Quick Return to Landing Page (Expanded only) */}
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => router.push("/")}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-medium text-gray-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Back to Landing</span>
            </button>
          )}
        </div>
      </aside>

      {/* About Developers Glassmorphic Modal */}
      <AboutDevelopersModal
        isOpen={isAboutDevsOpen}
        onClose={() => setIsAboutDevsOpen(false)}
      />
    </>
  );
}
