"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  TrendingUp,
  Calendar as CalendarIcon,
  Flame,
  Activity,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  CalendarCheck,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { api, StudentAnalytics } from "@/lib/api";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  studentId?: number;
}

export function AnalyticsModal({ isOpen, onClose, studentName, studentId }: AnalyticsModalProps) {
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    if (!studentId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await api.getStudentAnalytics(studentId);
      setAnalytics(data);
    } catch (err: any) {
      console.error("Failed to load student analytics:", err);
      setError(err?.message || "Unable to load attendance analytics.");
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    if (isOpen && studentId) {
      fetchAnalytics();
    } else {
      setAnalytics(null);
      setError(null);
    }
  }, [isOpen, studentId, fetchAnalytics]);

  if (!isOpen) return null;

  const totalSessions = analytics?.totalClasses ?? 0;
  const attendedCount = analytics?.totalAttended ?? 0;
  const absentCount = Math.max(0, totalSessions - attendedCount);
  const hasRecords = totalSessions > 0 || (analytics?.weeklyTrend && analytics.weeklyTrend.length > 0);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm p-3 sm:p-4">
        {/* Backdrop click to dismiss */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: "spring", duration: 0.45, bounce: 0.2 }}
          className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-[#0b1120] rounded-3xl border border-gray-200/80 dark:border-slate-800 shadow-2xl flex flex-col my-auto overflow-hidden text-gray-900 dark:text-slate-100"
        >
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between px-6 sm:px-8 py-5 border-b border-gray-100 dark:border-slate-800 bg-gray-50/90 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-10">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {studentName}
                </h2>
                {analytics && hasRecords && (
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      analytics.attendancePercentage >= 75
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60"
                        : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60"
                    }`}
                  >
                    {analytics.attendancePercentage >= 75 ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Good Standing
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 mr-1" /> Attendance Alert
                      </>
                    )}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                Institutional Attendance Analytics & Performance History
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              title="Close modal"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
            {/* 1. Loading Skeleton State */}
            {loading ? (
              <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading student analytics">
                {/* 3 Metric Card Skeletons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-5 rounded-2xl bg-gray-100 dark:bg-slate-800/60 border border-gray-200/60 dark:border-slate-800 space-y-3"
                    >
                      <div className="h-3 w-28 bg-gray-200 dark:bg-slate-700 rounded-full" />
                      <div className="h-8 w-24 bg-gray-300 dark:bg-slate-600 rounded-lg" />
                      <div className="h-3 w-36 bg-gray-200 dark:bg-slate-700 rounded-full" />
                    </div>
                  ))}
                </div>

                {/* Micro KPIs Skeleton */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-14 rounded-xl bg-gray-100 dark:bg-slate-800/40 border border-gray-200/50 dark:border-slate-800/60"
                    />
                  ))}
                </div>

                {/* Chart Skeleton */}
                <div className="p-6 rounded-2xl bg-gray-100 dark:bg-slate-800/60 border border-gray-200/60 dark:border-slate-800 space-y-4">
                  <div className="h-4 w-44 bg-gray-200 dark:bg-slate-700 rounded-full" />
                  <div className="h-56 w-full bg-gray-200/70 dark:bg-slate-700/50 rounded-xl" />
                </div>
              </div>
            ) : error ? (
              /* 2. Error State with Retry */
              <div className="py-20 flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-3 shadow-sm">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                  Unable to load attendance analytics
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm mb-4">
                  {error}
                </p>
                <button
                  onClick={fetchAnalytics}
                  className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                >
                  Try again
                </button>
              </div>
            ) : !studentId ? (
              /* 3. Unselected Student State */
              <div className="py-20 flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                  Student Not Selected
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
                  Select a student from the directory to inspect their attendance metrics.
                </p>
              </div>
            ) : !hasRecords ? (
              /* 4. Empty State (Zero attendance sessions logged) */
              <div className="py-20 flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3 shadow-sm">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                  No attendance records yet
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm">
                  Attendance analytics will appear once attendance has been recorded for this student.
                </p>
              </div>
            ) : analytics ? (
              /* 5. Real Analytics Content */
              <div className="space-y-6">
                {/* Primary Metric Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Card 1: Total Attendance */}
                  <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-800/40 flex flex-col justify-between transition-colors shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4" />
                          Total Attendance
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100/70 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                          {analytics.attendancePercentage >= 75 ? "Active" : "Low"}
                        </span>
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                        <AnimatedNumber value={analytics.attendancePercentage} suffix="%" />
                      </div>
                    </div>
                    <div className="text-xs text-emerald-700/90 dark:text-emerald-400/90 mt-3 font-medium flex items-center gap-1">
                      <span>↑ Based on {totalSessions} recorded session{totalSessions === 1 ? "" : "s"}</span>
                    </div>
                  </div>

                  {/* Card 2: Current Streak */}
                  <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-800/40 flex flex-col justify-between transition-colors shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                          <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          Current Streak
                        </span>
                        {analytics.longestStreak !== undefined && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100/70 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300">
                            Best: {analytics.longestStreak}d
                          </span>
                        )}
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                        <AnimatedNumber value={analytics.currentStreak} />{" "}
                        <span className="text-lg font-semibold text-gray-500 dark:text-slate-400">
                          Day{analytics.currentStreak === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-amber-700/90 dark:text-amber-400/90 mt-3 font-medium">
                      Consecutive present attendance
                    </div>
                  </div>

                  {/* Card 3: Classes Attended */}
                  <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-800/40 flex flex-col justify-between transition-colors shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                          <CalendarIcon className="w-4 h-4" />
                          Classes Attended
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100/70 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300">
                          {absentCount === 0 ? "Perfect" : `${absentCount} missed`}
                        </span>
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                        <AnimatedNumber value={attendedCount} />{" "}
                        <span className="text-lg font-normal text-gray-400 dark:text-slate-500">
                          / {totalSessions}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-blue-700/90 dark:text-blue-400/90 mt-3 font-medium">
                      Recorded cohort sessions
                    </div>
                  </div>
                </div>

                {/* Micro KPIs Summary Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-100 dark:border-slate-800 flex flex-col">
                    <span className="text-[11px] text-gray-500 dark:text-slate-400 font-medium">Present Days</span>
                    <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                      <AnimatedNumber value={attendedCount} />
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-100 dark:border-slate-800 flex flex-col">
                    <span className="text-[11px] text-gray-500 dark:text-slate-400 font-medium">Absent Days</span>
                    <span className="text-base font-bold text-rose-600 dark:text-rose-400">
                      <AnimatedNumber value={absentCount} />
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-100 dark:border-slate-800 flex flex-col">
                    <span className="text-[11px] text-gray-500 dark:text-slate-400 font-medium">Longest Streak</span>
                    <span className="text-base font-bold text-gray-900 dark:text-white">
                      <AnimatedNumber value={analytics.longestStreak ?? analytics.currentStreak} suffix=" Days" />
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-100 dark:border-slate-800 flex flex-col">
                    <span className="text-[11px] text-gray-500 dark:text-slate-400 font-medium">Overall Rate</span>
                    <span className="text-base font-bold text-gray-900 dark:text-white">
                      <AnimatedNumber value={analytics.attendancePercentage} suffix="%" />
                    </span>
                  </div>
                </div>

                {/* Weekly Attendance Trend Bar Chart */}
                <div className="bg-gray-50/60 dark:bg-slate-900/40 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Weekly Attendance Trend
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                        Present vs absent sessions across recent academic weeks
                      </p>
                    </div>
                  </div>

                  {analytics.weeklyTrend && analytics.weeklyTrend.length > 0 ? (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={analytics.weeklyTrend}
                          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="currentColor"
                            className="text-gray-200 dark:text-slate-800"
                            strokeOpacity={0.6}
                          />
                          <XAxis
                            dataKey="week"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                          />
                          <YAxis
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                            allowDecimals={false}
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(16, 185, 129, 0.05)" }}
                            content={({ active, payload, label }: any) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                const weekPresent = data.present || 0;
                                const weekAbsent = data.absent || 0;
                                const weekTotal = weekPresent + weekAbsent;
                                const weekRate =
                                  weekTotal > 0 ? Math.round((weekPresent / weekTotal) * 100) : 0;

                                return (
                                  <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-3 rounded-xl shadow-xl text-xs space-y-1.5 min-w-[140px]">
                                    <p className="font-semibold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-1">
                                      {data.week || label}
                                    </p>
                                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                                      <span className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> Present:
                                      </span>
                                      <span className="font-bold">{weekPresent}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
                                      <span className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-rose-500" /> Absent:
                                      </span>
                                      <span className="font-bold">{weekAbsent}</span>
                                    </div>
                                    <div className="pt-1 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-gray-700 dark:text-slate-200 font-semibold">
                                      <span>Rate:</span>
                                      <span className="text-emerald-600 dark:text-emerald-400">{weekRate}%</span>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Legend
                            wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                            formatter={(value) => (
                              <span className="text-gray-600 dark:text-slate-300 font-medium text-xs">
                                {value}
                              </span>
                            )}
                          />
                          <Bar
                            dataKey="present"
                            name="Present"
                            fill="#10b981"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={36}
                            isAnimationActive={true}
                            animationDuration={650}
                            animationEasing="ease-out"
                          />
                          <Bar
                            dataKey="absent"
                            name="Absent"
                            fill="#f43f5e"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={36}
                            isAnimationActive={true}
                            animationDuration={650}
                            animationEasing="ease-out"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-400 dark:text-slate-500 text-xs">
                      No weekly trend records recorded yet.
                    </div>
                  )}
                </div>

                {/* Monthly Distribution (if provided by backend) */}
                {analytics.monthlyDistribution && analytics.monthlyDistribution.length > 0 && (
                  <div className="bg-gray-50/60 dark:bg-slate-900/40 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                      Monthly Attendance Distribution
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {analytics.monthlyDistribution.map((m, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-white dark:bg-[#0b1120] border border-gray-200/70 dark:border-slate-800 flex flex-col justify-between"
                        >
                          <span className="text-xs font-semibold text-gray-600 dark:text-slate-400">{m.month}</span>
                          <span className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                            {Math.round(m.percentage)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
