"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  X,
  Trophy,
  Award,
  Clock,
  Calendar,
  Flame,
  CheckCircle2,
  AlertCircle,
  Loader2,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api, LibraryMemberAnalytics } from "@/lib/api";

interface LibraryMemberAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number | null;
  studentName?: string;
}

export function LibraryMemberAnalyticsModal({
  isOpen,
  onClose,
  studentId,
  studentName,
}: LibraryMemberAnalyticsModalProps) {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<LibraryMemberAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keyboard accessibility: Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && studentId) {
      setIsLoading(true);
      api
        .getLibraryMemberAnalytics(studentId)
        .then((res) => {
          setData(res);
        })
        .catch((err) => {
          console.error("Failed to load library member analytics:", err);
          setData(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setData(null);
    }
  }, [isOpen, studentId]);

  if (!mounted || !isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Dialog */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="library-analytics-modal-title"
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-3xl bg-white dark:bg-[#0b1120] rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden z-10 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-gray-50/80 to-white dark:from-[#0b1120] dark:to-[#0f172a]">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center text-lg font-bold shadow-inner border border-purple-200/50 dark:border-purple-800/40">
              {(data?.name || studentName || "S").charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="library-analytics-modal-title" className="text-xl font-bold text-gray-900 dark:text-white">
                  {data?.name || studentName || "Student Analytics"}
                </h2>
                {data?.rollNo && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                    {data.rollNo}
                  </span>
                )}
                {data?.rank && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                    <Trophy className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    Rank #{data.rank}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">@{data?.username || "username"}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              <p className="text-xs text-gray-400 font-medium">Computing student study metrics...</p>
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-xs text-gray-400">
              No study records found for this student.
            </div>
          ) : (
            <>
              {/* Metric Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-100 dark:border-amber-900/30 flex flex-col justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Current
                  </span>
                  <span className="text-xl font-extrabold text-amber-900 dark:text-amber-200 mt-1">
                    {data.currentStreak} <span className="text-xs font-medium text-amber-600 dark:text-amber-400">days</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-orange-50/70 dark:bg-orange-950/25 border border-orange-100 dark:border-orange-900/30 flex flex-col justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Best Streak
                  </span>
                  <span className="text-xl font-extrabold text-orange-900 dark:text-orange-200 mt-1">
                    {data.longestStreak} <span className="text-xs font-medium text-orange-600 dark:text-orange-400">days</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-100 dark:border-emerald-900/30 flex flex-col justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Days Visited
                  </span>
                  <span className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                    {data.totalDaysAttended} <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">days</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-100 dark:border-blue-900/30 flex flex-col justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Total Hours
                  </span>
                  <span className="text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                    {data.totalHoursStudied} <span className="text-xs font-medium text-blue-600 dark:text-blue-400">hrs</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/25 border border-purple-100 dark:border-purple-900/30 flex flex-col justify-center col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Avg Session
                  </span>
                  <span className="text-xl font-extrabold text-purple-900 dark:text-purple-200 mt-1">
                    {data.averageSessionDuration}
                  </span>
                </div>
              </div>

              {/* 7-Day Hours Studied Bar Chart */}
              <div className="p-5 rounded-3xl bg-gray-50/70 dark:bg-slate-900/60 border border-gray-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    7-Day Study Hours Distribution
                  </h4>
                  <span className="text-[11px] text-gray-400 dark:text-slate-500 font-medium">Current Week</span>
                </div>

                <div className="h-44 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.weeklyHours || []}
                      margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-slate-800" strokeOpacity={0.6} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                      <Tooltip
                        cursor={{ fill: "rgba(139, 92, 246, 0.06)" }}
                        content={({ active, payload, label }: any) => {
                          if (active && payload && payload.length) {
                            const val = payload[0].value;
                            return (
                              <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-2.5 rounded-xl shadow-xl text-xs">
                                <p className="font-semibold text-gray-900 dark:text-white mb-1">{label}</p>
                                <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium">
                                  <span>Hours Studied:</span>
                                  <span className="font-bold">{val ?? 0} hrs</span>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="hours" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Visits Log Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-slate-200">
                    Recent Study Sessions Log
                  </h4>
                  <span className="text-[11px] text-gray-400 dark:text-slate-500">
                    Showing latest {data.recentVisits?.length || 0} visits
                  </span>
                </div>

                <div className="border border-gray-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50/80 dark:bg-slate-900/80 border-b border-gray-100 dark:border-slate-800 text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-3">Entry</th>
                        <th className="py-2.5 px-3">Exit</th>
                        <th className="py-2.5 px-3">Duration</th>
                        <th className="py-2.5 px-4 text-right">Attendance Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800/80 text-gray-700 dark:text-slate-300">
                      {data.recentVisits && data.recentVisits.length > 0 ? (
                        data.recentVisits.map((v) => (
                          <tr key={v.id} className="hover:bg-gray-50/50 dark:hover:bg-emerald-950/15 transition-colors">
                            <td className="py-2.5 px-4 font-semibold text-gray-900 dark:text-white">{v.date}</td>
                            <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-slate-400">{v.entryTime}</td>
                            <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-slate-400">{v.exitTime}</td>
                            <td className="py-2.5 px-3 font-semibold text-gray-800 dark:text-slate-200">
                              {v.durationMinutes} min
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              {v.attended ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  Attendance Counted (≥30m)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
                                  <AlertCircle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                                  Study Hours Only (&lt;30m)
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-gray-400 dark:text-slate-500">
                            No study session logs recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-800 flex justify-end bg-gray-50/50 dark:bg-slate-900/60">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-gray-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-xl transition-colors shadow-sm"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
