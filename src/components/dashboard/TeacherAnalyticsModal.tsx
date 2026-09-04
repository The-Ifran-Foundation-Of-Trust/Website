"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Calendar, Users, Percent, AlertTriangle, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

interface TeacherAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: {
    id: number;
    name: string;
    username: string;
    rollNo?: string;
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
        const res = await api.getTeacherAnalytics(teacher.id);
        if (isMounted) {
          setData(res);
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
  }, [isOpen, teacher.id]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
          className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-slate-800"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Faculty Performance Analytics</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {teacher.rollNo || `T-${String(teacher.id).padStart(2, "0")}`}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Live academic engagement and attendance metrics for {teacher.name || teacher.username}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-8 space-y-6">
            {isLoading ? (
              <div className="py-16 text-center text-sm text-gray-500 flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
                Calculating live performance metrics...
              </div>
            ) : error ? (
              <div className="p-6 bg-red-50 text-red-600 text-sm rounded-2xl border border-red-100 text-center">
                {error}
              </div>
            ) : data ? (
              <>
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 bg-blue-50/60 rounded-2xl border border-blue-100 flex flex-col">
                    <div className="flex items-center justify-between text-blue-600 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Sessions Held</span>
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{data.totalClasses}</div>
                    <p className="text-xs text-blue-700/70 mt-1">Distinct attendance sessions</p>
                  </div>

                  <div className="p-5 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex flex-col">
                    <div className="flex items-center justify-between text-emerald-600 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Avg Attendance</span>
                      <Percent className="w-4 h-4" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{data.attendanceRate}%</div>
                    <p className="text-xs text-emerald-700/70 mt-1">Across assigned classes</p>
                  </div>

                  <div className="p-5 bg-amber-50/60 rounded-2xl border border-amber-100 flex flex-col">
                    <div className="flex items-center justify-between text-amber-600 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider">Cancellations</span>
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{data.classCancellations}</div>
                    <p className="text-xs text-amber-700/70 mt-1">Class-off declarations</p>
                  </div>
                </div>

                {/* Assigned Classes Breakdown */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    Class-Level Roster & Attendance Breakdown
                  </h3>

                  <div className="space-y-3">
                    {data.classBreakdown.map((item) => (
                      <div
                        key={item.className}
                        className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {item.className}
                            </span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-200/70 text-gray-700">
                              <Users className="w-3 h-3 mr-1" />
                              {item.totalStudents} enrolled
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 w-full sm:w-64">
                          <div className="flex-1 bg-gray-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, Math.max(0, item.attendanceRate))}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-gray-900 dark:text-white w-12 text-right">
                            {item.attendanceRate}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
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
