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

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [stats, graphs, pending] = await Promise.all([
        api.getAdminDashboardStats().catch(() => null),
        api.getAdminDashboardGraphs().catch(() => null),
        api.getPendingVerifications().catch(() => []),
      ]);
      setStatsData(stats);
      setGraphsData(graphs);
      setRecentApplications(Array.isArray(pending) ? pending.slice(0, 5) : []);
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

  const stats = [
    {
      title: "Total Teachers",
      value: statsData ? statsData.totalTeachers : "...",
      icon: BookOpen,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Total Students",
      value: statsData ? statsData.totalStudents : "...",
      icon: GraduationCap,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Library Students",
      value: statsData ? statsData.libraryStudents : "...",
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Attendance Today",
      value: statsData ? `${statsData.attendanceTodayPercentage}%` : "...",
      icon: CalendarCheck,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-1 mb-8">
        <div className="flex items-center text-sm text-gray-500 font-medium">
          <span className="text-gray-400">Dashboard</span>
          <ChevronRight className="w-4 h-4 mx-1" />
          <span className="text-gray-900">General</span>
        </div>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-semibold text-gray-900 tracking-tight"
        >
          General Overview
        </motion.h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4 hover:shadow-md transition-shadow"
          >
            <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center flex-shrink-0`}>
              <stat.icon className={`w-7 h-7 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.title}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Attendance Trend Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">7-Day Attendance Trend</h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                  <TrendingUp className="w-3 h-3 mr-1" /> Live
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Present vs. absent student engagement over the past week</p>
            </div>
          </div>

          <div className="h-72 w-full">
            {graphsData && graphsData.dailyTrends && graphsData.dailyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphsData.dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="absentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="dayName" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderRadius: "1rem",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="Present"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#presentGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="absent"
                    name="Absent"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#absentGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                    Loading trends...
                  </div>
                ) : (
                  "No attendance records logged yet."
                )}
              </div>
            )}
          </div>
        </div>

        {/* Class Distribution Bar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Academic Roster</h3>
            <p className="text-xs text-gray-400 mt-1">Enrolled student distribution by class</p>
          </div>

          <div className="h-72 w-full mt-4">
            {graphsData && graphsData.classDistribution && graphsData.classDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={graphsData.classDistribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="className" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderRadius: "1rem",
                      border: "1px solid #e2e8f0",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <Bar dataKey="studentCount" name="Enrolled" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">
                {isLoading ? "Loading class roster..." : "No class data available."}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Recent Pending Applications Feed */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Pending Registration Applications</h3>
              <p className="text-xs text-gray-400">Recent student and faculty candidates awaiting verification</p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/verification"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
          >
            View All Applications →
          </Link>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
            Loading pending queue...
          </div>
        ) : recentApplications.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-400">
            All registration applications are up to date. Zero pending reviews.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/50 rounded-xl px-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-xs">
                    {app.name ? app.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-gray-900">{app.name}</span>
                      <span className="text-xs text-gray-400">@{app.username}</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                        {app.role}
                      </span>
                      {app.requestedClass && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                          {app.requestedClass}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{app.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuickApprove(app)}
                    disabled={actionLoadingId === app.id}
                    className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors disabled:opacity-50"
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
                    className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-gray-600 transition-colors disabled:opacity-50"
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
