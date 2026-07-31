"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, TrendingUp, Calendar as CalendarIcon, Award, Activity } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { api } from "@/lib/api";

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  studentId?: number | string;
}

<<<<<<< HEAD
export function AnalyticsModal({ isOpen, onClose, studentName, studentId }: AnalyticsModalProps) {
  const [analytics, setAnalytics] = useState<{
    attendancePercentage: number;
    currentStreak: number;
    longestStreak: number;
    totalAttended: number;
    totalClasses: number;
    weeklyTrend: Array<{ week: string; present: number; absent: number }>;
    monthlyDistribution: Array<{ month: string; percentage: number }>;
  } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    }
    const modal = modalRef.current;
    if (!modal) return;
    
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = Array.from(modal.querySelectorAll<HTMLElement>(focusableSelectors));
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];
    
    firstFocusable?.focus();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable?.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable?.focus();
          }
        }
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (!isOpen) {
        previousFocusRef.current?.focus();
      }
    };
  }, [isOpen, onClose]);
=======

>>>>>>> 638f579d2de093283737eb766929841a0eefb986

  useEffect(() => {
    if (isOpen && studentId) {
      api.getStudentAnalytics(studentId)
        .then(setAnalytics)
        .catch((err) => console.error("Failed to load student analytics:", err));
    }
  }, [isOpen, studentId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-gray-900/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={onClose}
          />
          
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-xl flex flex-col my-8"
          >
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between px-6 md:px-8 py-5 md:py-6 border-b border-gray-100 bg-gray-50/90 backdrop-blur-md sticky top-0 z-10 rounded-t-3xl">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">{studentName}</h2>
              <p className="text-sm text-gray-500 mt-1">Deep Analytics & Attendance History</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

<<<<<<< HEAD
          <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <div className="flex items-center space-x-2 text-emerald-600 mb-2">
                  <Activity className="w-4 h-4" />
                  <span className="text-sm font-medium">Attendance %</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">
                  {analytics ? `${analytics.attendancePercentage}%` : "92.5%"}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100">
                <div className="flex items-center space-x-2 text-blue-600 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-medium">Current Streak</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">
                  {analytics ? `${analytics.currentStreak} Days` : "14 Days"}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <div className="flex items-center space-x-2 text-purple-600 mb-2">
                  <Award className="w-4 h-4" />
                  <span className="text-sm font-medium">Longest Streak</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">
                  {analytics ? `${analytics.longestStreak} Days` : "28 Days"}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-100">
                <div className="flex items-center space-x-2 text-orange-600 mb-2">
                  <CalendarIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">Classes Attended</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">
                  {analytics ? `${analytics.totalAttended}/${analytics.totalClasses}` : "142/154"}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Line Chart */}
              <div className="p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-medium text-gray-900 mb-6">Weekly Trend</h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics?.weeklyTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dx={-10} domain={[0, 10]} />
                      <Tooltip 
                        contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                      />
                      <Line type="monotone" dataKey="present" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "#fff" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-medium text-gray-900 mb-6">Past Month Distribution</h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics?.weeklyTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dx={-10} />
                      <Tooltip 
                        cursor={{ fill: "#f3f4f6" }}
                        contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                      />
                      <Bar dataKey="present" name="Present" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="absent" name="Absent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
=======
          <div className="p-6 md:p-8 overflow-y-auto flex-1 flex flex-col items-center justify-center text-gray-500 py-24 text-center">
            <Activity className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Not Available</h3>
            <p className="max-w-sm">Deep analytics and attendance history for individual students will appear here once the backend API supports this feature.</p>
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
}
