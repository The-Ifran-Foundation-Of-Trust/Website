"use client";

import { motion } from "framer-motion";
import {
  Users,
  BookOpen,
  GraduationCap,
  CalendarCheck,
  ChevronRight,
  ShieldCheck,
  Check,
  X,
  TrendingUp,
  Clock,
  Loader2
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from "recharts";
import { useState, useEffect } from "react";
import Link from "next/link";
import { api, VerificationRequest } from "@/lib/api";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

interface DailyTrend {
  date: string;
  dayName: string;
  present: number;
  absent: number;
  attendancePercentage: number;
}

interface ClassDistribution {
  className: string;
  studentCount: number;
  attendanceRate: number;
}

interface AdminGraphsData {
  dailyTrends: DailyTrend[];
  classDistribution: ClassDistribution[];
}

export default function AdminDashboardPage() {
  const [statsData, setStatsData] = useState<any>(null);
  const [graphsData, setGraphsData] = useState<AdminGraphsData | null>(null);
  const [recentApplications, setRecentApplications] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [selectedTrendPoint, setSelectedTrendPoint] = useState<DailyTrend | null>(null);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [stats, graphs, pending, students] = await Promise.all([
        api.getAdminDashboardStats().catch(() => null),
        api.getAdminDashboardGraphs().catch(() => null),
        api.getPendingVerifications().catch(() => []),
        api.getStudents().catch(() => []),
      ]);
      setStatsData(stats);
      setRecentApplications(Array.isArray(pending) ? pending.slice(0, 5) : []);

      // If graphs API was not available or empty, calculate distribution from real students
      if (graphs && graphs.classDistribution && graphs.classDistribution.length > 0) {
        setGraphsData(graphs);
      } else if (Array.isArray(students) && students.length > 0) {
        const classMap = new Map<string, { count: number; totalPct: number }>();
        students.forEach((s: any) => {
          const cls = s.className || s.class || "General";
          const current = classMap.get(cls) || { count: 0, totalPct: 0 };
          current.count += 1;
          current.totalPct += (typeof s.attendancePercentage === "number" ? s.attendancePercentage : 0);
          classMap.set(cls, current);
        });

        const classDist: ClassDistribution[] = Array.from(classMap.entries()).map(([className, data]) => ({
          className,
          studentCount: data.count,
          attendanceRate: data.count > 0 ? Math.round(data.totalPct / data.count) : 0,
        }));

        setGraphsData({
          dailyTrends: graphs?.dailyTrends || [],
          classDistribution: classDist,
        });
      } else {
        setGraphsData(graphs);
      }
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleQuickApprove = async (req: VerificationRequest) => {
    try {
      setActionLoadingId(req.id);
      const targetClass = req.requestedClass || "Class IX";
      await api.approveVerification(req.id, targetClass);
      setRecentApplications((prev) => prev.filter((r) => r.id !== req.id));
      const updatedStats = await api.getAdminDashboardStats().catch(() => null);
      if (updatedStats) setStatsData(updatedStats);
    } catch (err) {
      console.error("Failed to approve verification:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleQuickReject = async (id: number) => {
    try {
      setActionLoadingId(id);
      await api.rejectVerification(id);
      setRecentApplications((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Failed to reject verification:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatStatValue = (val: any) => {
    if (val === null || val === undefined) return "...";
    if (typeof val === "number") {
      return val < 10 && val >= 0 ? `0${val}` : `${val}`;
    }
    return val;
  };

  const stats = [
    {
      title: "Total Faculty",
      value: statsData ? formatStatValue(statsData.totalTeachers) : "...",
      subtitle: "Verified teaching staff",
      icon: BookOpen,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50",
    },
    {
      title: "Enrolled Students",
      value: statsData ? formatStatValue(statsData.totalStudents) : "...",
      subtitle: "Active academic cohorts",
      icon: GraduationCap,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50",
    },
    {
      title: "Library Members",
      value: statsData ? formatStatValue(statsData.libraryStudents) : "...",
      subtitle: "Self-study reading roster",
      icon: Users,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/50",
    },
    {
      title: "Today's Attendance",
      value: statsData ? `${statsData.attendanceTodayPercentage}%` : "...",
      subtitle: "Across all classes",
      icon: CalendarCheck,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-xs font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
            <span>GENERAL DASHBOARD</span>
            <span className="mx-2 text-gray-300 dark:text-slate-600">•</span>
            <span className="text-gray-500 dark:text-slate-400 font-medium">Administration Portal</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
          >
            Institutional Overview
          </motion.h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
            Real-time enrollment metrics, campus attendance trends, and verification queues.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/admin/verification"
            className="inline-flex items-center px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm shadow-emerald-600/20 transition-all"
          >
            <ShieldCheck className="w-4 h-4 mr-2" />
            Verification Queue
            {recentApplications.length > 0 && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500 text-white font-bold">
                {recentApplications.length}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-5 sm:p-6 bg-white dark:bg-[#0b1120] rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-sm animate-pulse flex items-center space-x-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-slate-800 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-20 bg-gray-100 dark:bg-slate-800 rounded" />
                <div className="h-7 w-14 bg-gray-200 dark:bg-slate-700 rounded" />
                <div className="h-2.5 w-24 bg-gray-100 dark:bg-slate-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="p-5 sm:p-6 bg-white dark:bg-[#0b1120] rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md hover:border-emerald-500/20 dark:hover:border-emerald-500/20 transition-all flex items-center space-x-4"
            >
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center flex-shrink-0 p-3`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 truncate">
                  {stat.title}
                </p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5 tracking-tight">
                  <AnimatedNumber value={stat.value} />
                </h3>
                <p className="text-[11px] text-gray-400 dark:text-slate-500 truncate mt-0.5">
                  {stat.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Attendance Trend Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0b1120] p-6 rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                    7-Day Attendance Trend
                  </h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50">
                    <TrendingUp className="w-3 h-3 mr-1" /> Live
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Present vs. absent campus engagement over the past week. Click any point to inspect.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Present
                </span>
                <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Absent
                </span>
              </div>
            </div>

            {/* Click-to-inspect popover per Section 10 & 13 */}
            {selectedTrendPoint && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs flex items-center justify-between border border-slate-700 shadow-md">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <span className="font-semibold text-emerald-400">
                    {selectedTrendPoint.dayName} ({selectedTrendPoint.date}):
                  </span>
                  <span>
                    Present: <strong className="text-emerald-300 font-bold">{selectedTrendPoint.present}</strong>
                  </span>
                  <span>
                    Absent: <strong className="text-rose-300 font-bold">{selectedTrendPoint.absent}</strong>
                  </span>
                  <span className="text-slate-300">
                    Rate: <strong className="text-white">{selectedTrendPoint.attendancePercentage}%</strong>
                  </span>
                </div>
                <button
                  onClick={() => setSelectedTrendPoint(null)}
                  className="ml-3 text-slate-400 hover:text-white transition-colors"
                  title="Close inspection"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="h-72 w-full mt-2">
            {graphsData && graphsData.dailyTrends && graphsData.dailyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={graphsData.dailyTrends}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  onClick={(e: any) => {
                    if (e && e.activePayload && e.activePayload.length > 0) {
                      setSelectedTrendPoint(e.activePayload[0].payload);
                    }
                  }}
                >
                  <defs>
                    <linearGradient id="presentGradAdmin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="absentGradAdmin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.2} />
                  <XAxis
                    dataKey="dayName"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "0.75rem",
                      border: "1px solid rgba(51, 65, 85, 0.6)",
                      color: "#ffffff",
                      fontSize: "12px",
                      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)",
                    }}
                    labelStyle={{ color: "#e2e8f0", fontWeight: 600 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="Present"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#presentGradAdmin)"
                    isAnimationActive={true}
                    animationDuration={650}
                    animationEasing="ease-out"
                    activeDot={{ r: 5, fill: "#10b981", stroke: "#ffffff", strokeWidth: 2, cursor: "pointer" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="absent"
                    name="Absent"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#absentGradAdmin)"
                    isAnimationActive={true}
                    animationDuration={650}
                    animationEasing="ease-out"
                    activeDot={{ r: 4, fill: "#f43f5e", stroke: "#ffffff", strokeWidth: 1.5, cursor: "pointer" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-sm text-gray-400 dark:text-slate-500 gap-2">
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                    <span>Loading attendance trend...</span>
                  </div>
                ) : (
                  <>
                    <CalendarCheck className="w-8 h-8 text-gray-300 dark:text-slate-600 mb-1" />
                    <p className="font-medium text-gray-600 dark:text-slate-400">No attendance data recorded yet</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      Attendance records logged by teachers will graph automatically here.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Academic Roster Bar Chart */}
        <div className="bg-white dark:bg-[#0b1120] p-6 rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Academic Roster</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
              Enrolled student distribution across academic classes
            </p>
          </div>

          <div className="h-72 w-full mt-4">
            {graphsData && graphsData.classDistribution && graphsData.classDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={graphsData.classDistribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-slate-800" strokeOpacity={0.6} />
                  <XAxis
                    dataKey="className"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(16, 185, 129, 0.06)" }}
                    content={({ active, payload, label }: any) => {
                      if (active && payload && payload.length) {
                        const count = payload[0].value;
                        return (
                          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-3 rounded-xl shadow-xl text-xs">
                            <p className="font-semibold text-gray-900 dark:text-white mb-1.5">{label}</p>
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                              <span className="text-gray-600 dark:text-slate-300">Enrolled Students:</span>
                              <span className="font-bold text-gray-900 dark:text-white">{count}</span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                    formatter={(value) => <span className="text-gray-600 dark:text-slate-300 font-medium text-xs">{value}</span>}
                  />
                  <Bar
                    dataKey="studentCount"
                    name="Enrolled"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={true}
                    animationDuration={650}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-sm text-gray-400 dark:text-slate-500 gap-2">
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                    <span>Loading class roster...</span>
                  </div>
                ) : (
                  <>
                    <GraduationCap className="w-8 h-8 text-gray-300 dark:text-slate-600 mb-1" />
                    <p className="font-medium text-gray-600 dark:text-slate-400">No class roster logged</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      Approved student enrollments will populate this distribution.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Recent Pending Applications Feed */}
      <div className="bg-white dark:bg-[#0b1120] rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/50 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                Pending Registration Applications
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Recent faculty and student registration candidates awaiting administrative review
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/verification"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Applications</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-sm text-gray-400 dark:text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
            <span>Loading pending queue...</span>
          </div>
        ) : recentApplications.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500 dark:text-slate-400 bg-gray-50/50 dark:bg-slate-900/30 rounded-2xl border border-dashed border-gray-200 dark:border-slate-800">
            <ShieldCheck className="w-8 h-8 text-emerald-500/50 mx-auto mb-2" />
            <p className="font-medium text-gray-700 dark:text-slate-300">All registration applications are up to date</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">Zero pending verification requests in the queue.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-slate-800/80">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/60 dark:hover:bg-slate-800/40 rounded-xl px-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-xs border border-emerald-100 dark:border-emerald-900/40 flex-shrink-0">
                    {app.name ? app.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-gray-900 dark:text-white">{app.name}</span>
                      <span className="text-xs text-gray-400 dark:text-slate-500">@{app.username}</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 border border-gray-200/50 dark:border-slate-700/50">
                        {app.role}
                      </span>
                      {app.requestedClass && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/50">
                          {app.requestedClass}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{app.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleQuickApprove(app)}
                    disabled={actionLoadingId === app.id}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm shadow-emerald-600/20 transition-all disabled:opacity-50"
                  >
                    {actionLoadingId === app.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1" /> Approve
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleQuickReject(app.id)}
                    disabled={actionLoadingId === app.id}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200 dark:hover:border-red-800 hover:text-red-600 dark:hover:text-red-400 text-gray-600 dark:text-slate-300 transition-colors disabled:opacity-50"
                  >
                    {actionLoadingId === app.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <X className="w-3.5 h-3.5 mr-1" /> Reject
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
