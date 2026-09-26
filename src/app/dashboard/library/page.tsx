"use client";

import { motion } from "framer-motion";
import {
  CalendarCheck,
  TrendingUp,
  AlertCircle,
  Award,
  Trophy,
  LogIn,
  LogOut,
  Clock,
  CheckCircle2,
  Timer,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useState, useEffect } from "react";
import { api, LibraryStats, Announcement } from "@/lib/api";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export default function LibraryDashboardPage() {
  const [activeSession, setActiveSession] = useState<any>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [stats, setStats] = useState<LibraryStats | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [operatingHours, setOperatingHours] = useState<{ openTime: string; closeTime: string } | null>(null);
  const [sessionFeedback, setSessionFeedback] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [sessionData, statsData, annData, hoursData] = await Promise.all([
        api.getCurrentLibrarySession().catch(() => ({ active: false })),
        api.getLibraryStats().catch(() => null),
        api.getAnnouncements("LIBRARY").catch(() => []),
        api.getLibraryOperatingHours().catch(() => null),
      ]);

      if (sessionData && sessionData.active) {
        setActiveSession(sessionData);
        setElapsedSeconds(sessionData.elapsedSeconds || 0);
      } else {
        setActiveSession(null);
        setElapsedSeconds(0);
      }

      setStats(statsData);
      setAnnouncements(annData || []);
      setOperatingHours(hoursData);
    } catch (err) {
      console.error("Failed to fetch library dashboard data:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Live ticking elapsed seconds counter when session is active
  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const formatElapsed = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`;
    }
    return `${mins.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`;
  };

  const handleEnterLibrary = async () => {
    setIsProcessing(true);
    setSessionFeedback(null);
    try {
      const res = await api.enterLibrarySession();
      setActiveSession(res);
      setElapsedSeconds(0);
      setSessionFeedback({
        type: "success",
        message: "Welcome to the reading lounge! Study for at least 30 continuous minutes to mark daily attendance.",
      });
      fetchDashboardData();
    } catch (err: any) {
      setSessionFeedback({
        type: "error",
        message: err.message || "Unable to register library entry. Please check operating hours.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExitLibrary = async () => {
    setIsProcessing(true);
    setSessionFeedback(null);
    try {
      const res = await api.exitLibrarySession();
      setActiveSession(null);
      setElapsedSeconds(0);
      if (res.attended) {
        setSessionFeedback({
          type: "success",
          message: `Session Completed: ${res.durationMinutes} minutes (${res.hoursStudied} hrs). Attendance marked as Present!`,
        });
      } else {
        setSessionFeedback({
          type: "info",
          message: `Session Completed: ${res.durationMinutes} minutes. Notice: 30 minutes of continuous study required for attendance qualification.`,
        });
      }
      fetchDashboardData();
    } catch (err: any) {
      setSessionFeedback({
        type: "error",
        message: err.message || "Failed to register library exit.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Latest Announcement Banner */}
      {announcements.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-3xl p-5 flex items-start space-x-3 shadow-sm"
        >
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div className="space-y-1 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">{announcements[0].title}</h4>
              <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full">
                Notice
              </span>
            </div>
            <p className="text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">{announcements[0].content}</p>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
          >
            Library Reading Lounge
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="text-sm text-gray-500 dark:text-slate-400 mt-1"
          >
            Track your continuous study sessions, view weekly analytics, and climb the leaderboard.
          </motion.p>
        </div>

        {operatingHours && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-gray-600 dark:text-slate-300">
            <Clock className="w-3.5 h-3.5 text-gray-400 dark:text-slate-400" />
            <span>
              Operating Hours: {operatingHours.openTime} – {operatingHours.closeTime}
            </span>
          </div>
        )}
      </motion.div>

      {/* Session Feedback Banner */}
      {sessionFeedback && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl border flex items-center gap-3 text-xs md:text-sm font-medium ${
            sessionFeedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
              : sessionFeedback.type === "error"
              ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300"
              : "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300"
          }`}
        >
          {sessionFeedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-blue-600 dark:text-blue-400" />
          )}
          <span>{sessionFeedback.message}</span>
        </motion.div>
      )}

      {/* Interactive Session Widget */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 bg-white dark:bg-[#0b1120] rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6"
      >
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span
              className={`w-3 h-3 rounded-full ${
                activeSession ? "bg-emerald-500 animate-ping" : "bg-gray-300 dark:bg-slate-600"
              }`}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
              {activeSession ? "Active Study Session" : "Reading Lounge Inactive"}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {activeSession ? "Currently Studying" : "Ready to Start Studying?"}
          </h2>

          <p className="text-xs text-gray-500 dark:text-slate-400 max-w-md">
            {activeSession
              ? `Session started at ${new Date(activeSession.entryTime).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}. Remember to stay for at least 30 continuous minutes to qualify for daily attendance.`
              : "Check in when you sit down in the library. Stay for 30 minutes continuously to automatically record today's attendance."}
          </p>

          {activeSession && (
            <div className="flex items-center justify-center md:justify-start gap-2 pt-2 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-2xl">
              <Timer className="w-6 h-6 animate-pulse" />
              <span>{formatElapsed(elapsedSeconds)}</span>
            </div>
          )}
        </div>

        <div className="w-full md:w-auto">
          {activeSession ? (
            <button
              onClick={handleExitLibrary}
              disabled={isProcessing}
              className="w-full md:w-auto px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-red-600/20 transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Exit Library & Complete Session
            </button>
          ) : (
            <button
              onClick={handleEnterLibrary}
              disabled={isProcessing}
              className="w-full md:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Enter Library & Start Session
            </button>
          )}
        </div>
      </motion.div>

      {/* KPI Cards: Streak & Rank */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#0b1120] p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center shrink-0">
            <Award className="w-8 h-8 text-amber-500 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Active Streak
            </p>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-gray-900 dark:text-white font-mono">
                <AnimatedNumber value={stats?.streak || 0} />
              </span>
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">consecutive days</span>
            </div>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">Requires 30+ min study sessions</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#0b1120] p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center shrink-0">
            <Trophy className="w-8 h-8 text-blue-500 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Global Leaderboard Rank
            </p>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-gray-900 dark:text-white font-mono">
                <AnimatedNumber prefix="#" value={stats?.rank || 1} />
              </span>
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">among peers</span>
            </div>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">Sorted by streak and total hours</p>
          </div>
        </motion.div>
      </div>

      {/* Dual Graphs: Hours Studied & Attendance Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Weekly Hours Studied */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#0b1120] p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Hours Studied (Past 7 Days)
              </h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">Daily study hours logged</p>
            </div>
          </div>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.weeklyStats || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800/80" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "1rem",
                    border: "1px solid rgba(226, 232, 240, 0.8)",
                    backgroundColor: "#ffffff",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorHours)"
                  isAnimationActive={true}
                  animationDuration={650}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Graph 2: Daily Attendance Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-[#0b1120] p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Attendance Qualification Trend
              </h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">Sessions qualifying (≥ 30 min continuous)</p>
            </div>
          </div>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(stats?.weeklyStats || []).map((item) => ({
                  name: item.name,
                  attended: item.hours >= 0.5 ? 1 : 0,
                }))}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800/80" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} ticks={[0, 1]} />
                <Tooltip
                  formatter={(value: any) => (value === 1 ? ["Qualified", "Attendance"] : ["Unqualified", "Attendance"])}
                  contentStyle={{
                    borderRadius: "1rem",
                    border: "1px solid rgba(226, 232, 240, 0.8)",
                    backgroundColor: "#ffffff",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                />
                <Bar
                  dataKey="attended"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                  isAnimationActive={true}
                  animationDuration={650}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
