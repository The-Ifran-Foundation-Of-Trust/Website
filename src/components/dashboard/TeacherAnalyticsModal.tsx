"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Percent, AlertTriangle, BookOpen, Users, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { AnimatedProgressBar } from "@/components/ui/AnimatedProgressBar";
import { api } from "@/lib/api";

interface TeacherAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: {
    id: number;
    name: string;
    username: string;
    rollNo?: string;
    assignedClasses?: string[];
    classes?: string[];
  };
}

interface TeacherAnalyticsData {
  teacherId: number;
  teacherName: string;
  username: string;
  rollNo: string;
  assignedClasses: string[];
  totalClasses: number;
  attendanceRate: number;
  classCancellations: number;
  classBreakdown: Array<{
    className: string;
    totalStudents: number;
    attendanceRate: number;
  }>;
}

export function TeacherAnalyticsModal({ isOpen, onClose, teacher }: TeacherAnalyticsModalProps) {
  const [data, setData] = useState<TeacherAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const loadAnalytics = async () => {
      try {
        setIsLoading(true);
        setError("");

        // Attempt direct analytics API first
        let analyticsResult: TeacherAnalyticsData | null = null;
        try {
          analyticsResult = await api.getTeacherAnalytics(teacher.id);
        } catch {
          analyticsResult = null;
        }

        // If direct analytics endpoint didn't provide data, synthesize from real students and classes
        if (!analyticsResult) {
          const assigned = teacher.assignedClasses || teacher.classes || [];
          let students: any[] = [];
          try {
            const fetchedStudents = await api.getStudents();
            if (Array.isArray(fetchedStudents)) {
              students = fetchedStudents;
            }
          } catch {
            students = [];
          }

          const breakdown = assigned.map((cls) => {
            const classStudents = students.filter(
              (s) => (s.className || s.class || "").toLowerCase() === cls.toLowerCase()
            );
            const totalStudents = classStudents.length;
            const avgRate =
              totalStudents > 0
                ? Math.round(
                    classStudents.reduce(
                      (acc, s) => acc + (typeof s.attendancePercentage === "number" ? s.attendancePercentage : 0),
                      0
                    ) / totalStudents
                  )
                : 0;

            return {
              className: cls,
              totalStudents,
              attendanceRate: avgRate,
            };
          });

          const totalAssignedStudents = breakdown.reduce((acc, b) => acc + b.totalStudents, 0);
          const overallRate =
            breakdown.length > 0 && totalAssignedStudents > 0
              ? Math.round(
                  breakdown.reduce((acc, b) => acc + b.attendanceRate * b.totalStudents, 0) /
                    totalAssignedStudents
                )
              : 0;

          analyticsResult = {
            teacherId: teacher.id,
            teacherName: teacher.name,
            username: teacher.username,
            rollNo: teacher.rollNo || `T-${String(teacher.id).padStart(2, "0")}`,
            assignedClasses: assigned,
            totalClasses: assigned.length,
            attendanceRate: overallRate,
            classCancellations: 0,
            classBreakdown: breakdown,
          };
        }

        if (isMounted) {
          setData(analyticsResult);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || "Failed to load faculty analytics.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, [isOpen, teacher]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-full max-w-3xl bg-white dark:bg-[#0b1120] rounded-3xl shadow-2xl overflow-hidden border border-gray-200/80 dark:border-slate-800"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/40">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                  Faculty Performance Analytics
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                  {teacher.rollNo || `T-${String(teacher.id).padStart(2, "0")}`}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-1">
                Real-time academic performance and class engagement for {teacher.name || teacher.username}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {isLoading ? (
              /* Theme-aware Subtle Skeletons per Section 11 */
              <div className="space-y-6 animate-pulse">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-5 rounded-2xl border border-gray-100 dark:border-slate-800/80 bg-gray-50/60 dark:bg-slate-900/50 space-y-3"
                    >
                      <div className="h-3 w-20 bg-gray-200 dark:bg-slate-800 rounded" />
                      <div className="h-8 w-16 bg-gray-300 dark:bg-slate-700 rounded" />
                      <div className="h-2.5 w-28 bg-gray-200 dark:bg-slate-800 rounded" />
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="h-4 w-48 bg-gray-200 dark:bg-slate-800 rounded" />
                  <div className="space-y-2.5">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-16 rounded-2xl border border-gray-100 dark:border-slate-800/80 bg-gray-50/60 dark:bg-slate-900/50"
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : error ? (
              <div className="p-6 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-sm rounded-2xl border border-red-100 dark:border-red-900/50 text-center">
                {error}
              </div>
            ) : data ? (
              <>
                {/* Metric Summary Cards per Section 10 */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Sessions / Assigned Classes */}
                  <div className="p-5 rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
                    <div className="flex items-center justify-between text-gray-500 dark:text-slate-400 mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">Assigned Classes</span>
                      <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                        <Calendar className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                      <AnimatedNumber value={data.totalClasses} />
                    </div>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">Active class cohorts</p>
                  </div>

                  {/* Avg Attendance */}
                  <div className="p-5 rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
                    <div className="flex items-center justify-between text-gray-500 dark:text-slate-400 mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">Attendance Rate</span>
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <Percent className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                      <AnimatedNumber value={data.attendanceRate} suffix="%" />
                    </div>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">Across assigned students</p>
                  </div>

                  {/* Cancellations */}
                  <div className="p-5 rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm flex flex-col justify-between hover:border-emerald-500/30 transition-colors">
                    <div className="flex items-center justify-between text-gray-500 dark:text-slate-400 mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider">Cancellations</span>
                      <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                      <AnimatedNumber value={data.classCancellations} />
                    </div>
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">Class-off notifications</p>
                  </div>
                </div>

                {/* Assigned Classes Breakdown */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-slate-400 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Class Roster & Engagement Breakdown
                  </h3>

                  {data.classBreakdown.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-gray-200 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/30">
                      <Users className="w-8 h-8 text-gray-400 dark:text-slate-600 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">No classes assigned yet</p>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                        Assign classes in Manage Teachers to track attendance engagement.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                      {data.classBreakdown.map((item) => (
                        <div
                          key={item.className}
                          className="p-4 rounded-2xl border border-gray-200/70 dark:border-slate-800 bg-white dark:bg-[#0b1120] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                              {item.className}
                            </span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50 flex-shrink-0">
                              <Users className="w-3 h-3 mr-1" />
                              {item.totalStudents} enrolled
                            </span>
                          </div>

                          <div className="flex items-center gap-4 w-full sm:w-60">
                            <div className="flex-1">
                              <AnimatedProgressBar value={item.attendanceRate} />
                            </div>
                            <span className="text-xs font-bold text-gray-900 dark:text-white w-10 text-right">
                              {item.attendanceRate}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : null}

            <div className="flex items-center justify-end pt-4 border-t border-gray-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
