"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, TrendingUp, Calendar as CalendarIcon, Award, Activity, Loader2 } from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { api, StudentAnalytics } from "@/lib/api";

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  studentId?: number;
}

export function AnalyticsModal({ isOpen, onClose, studentName, studentId }: AnalyticsModalProps) {
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && studentId) {
      setLoading(true);
      setError("");
      api.getStudentAnalytics(studentId)
        .then((data) => {
          setAnalytics(data);
        })
        .catch((err) => {
          console.error("Failed to load student analytics:", err);
          setError("Failed to load attendance analytics.");
        })
        .finally(() => setLoading(false));
    } else {
      setAnalytics(null);
    }
  }, [isOpen, studentId]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-gray-900/40 backdrop-blur-sm p-4">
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
          className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-xl flex flex-col my-8 overflow-hidden"
        >
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between px-6 md:px-8 py-5 md:py-6 border-b border-gray-100 bg-gray-50/90 backdrop-blur-md sticky top-0 z-10">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">{studentName}</h2>
              <p className="text-sm text-gray-500 mt-1">Deep Analytics & Attendance History</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 md:p-8 overflow-y-auto flex-1">
            {loading ? (
              <div className="py-24 flex flex-col items-center justify-center text-gray-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                <span className="text-sm font-medium">Loading attendance analytics...</span>
              </div>
            ) : error ? (
              <div className="py-24 flex flex-col items-center justify-center text-red-500 gap-2 text-center">
                <Activity className="w-10 h-10 text-red-300 mb-2" />
                <h3 className="text-lg font-medium text-gray-900">Analytics Error</h3>
                <p className="text-sm text-gray-500 max-w-sm">{error}</p>
              </div>
            ) : !studentId ? (
              <div className="py-24 flex flex-col items-center justify-center text-gray-500 text-center">
                <Activity className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Student Not Selected</h3>
                <p className="max-w-sm text-sm">Select a student from the directory to inspect their attendance metrics.</p>
              </div>
            ) : analytics ? (
              <div className="space-y-6">
                {/* Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-600 font-semibold mb-1 uppercase tracking-wider">
                      <TrendingUp className="w-3.5 h-3.5" /> Total Attendance
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{analytics.attendancePercentage}%</div>
                  </div>
                  <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-xs text-blue-600 font-semibold mb-1 uppercase tracking-wider">
                      <Award className="w-3.5 h-3.5" /> Current Streak
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{analytics.currentStreak} Days</div>
                  </div>
                  <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-xs text-purple-600 font-semibold mb-1 uppercase tracking-wider">
                      <CalendarIcon className="w-3.5 h-3.5" /> Classes Attended
                    </div>
                    <div className="text-3xl font-bold text-gray-900">
                      {analytics.totalAttended ?? 0} <span className="text-base text-gray-400 font-normal">/ {analytics.totalClasses ?? 0}</span>
                    </div>
                  </div>
                </div>

                {/* Trend Chart */}
                <div className="bg-gray-50/50 rounded-2xl border border-gray-100 p-6">
                  <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    Weekly Attendance Trend
                  </h3>
                  {analytics.weeklyTrend && analytics.weeklyTrend.length > 0 ? (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart 
                          data={analytics.weeklyTrend.map((item) => {
                            const total = item.present + item.absent;
                            const rate = total > 0 ? Math.round((item.present / total) * 100) : 0;
                            return {
                              week: item.week,
                              attendanceRate: rate,
                              present: item.present,
                              absent: item.absent,
                            };
                          })} 
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="week" tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                          <YAxis domain={[0, 100]} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                          <Tooltip 
                            formatter={(value: any, name: string) => [
                              `${value}%`, 
                              "Attendance Rate"
                            ]} 
                            contentStyle={{ backgroundColor: "#ffffff", borderRadius: "0.75rem", border: "1px solid #e2e8f0" }}
                          />
                          <Bar dataKey="attendanceRate" fill="#10b981" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
                      No weekly trend records recorded yet.
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
