"use client";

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

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
}

const lineData = [
  { name: "W1", value: 85 },
  { name: "W2", value: 88 },
  { name: "W3", value: 92 },
  { name: "W4", value: 95 },
  { name: "W5", value: 89 },
  { name: "W6", value: 98 },
  { name: "W7", value: 100 },
];

const barData = [
  { name: "Week 1", present: 5, absent: 1 },
  { name: "Week 2", present: 6, absent: 0 },
  { name: "Week 3", present: 4, absent: 2 },
  { name: "Week 4", present: 6, absent: 0 },
];

export function AnalyticsModal({ isOpen, onClose, studentName }: AnalyticsModalProps) {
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
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <div className="flex items-center space-x-2 text-emerald-600 mb-2">
                  <Activity className="w-4 h-4" />
                  <span className="text-sm font-medium">Attendance %</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">92.5%</div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100">
                <div className="flex items-center space-x-2 text-blue-600 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-medium">Current Streak</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">14 Days</div>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
                <div className="flex items-center space-x-2 text-purple-600 mb-2">
                  <Award className="w-4 h-4" />
                  <span className="text-sm font-medium">Longest Streak</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">28 Days</div>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-100">
                <div className="flex items-center space-x-2 text-orange-600 mb-2">
                  <CalendarIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">Classes Attended</span>
                </div>
                <div className="text-2xl font-semibold text-gray-900">142/154</div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Line Chart */}
              <div className="p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-medium text-gray-900 mb-6">Past 7 Weeks Trend</h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dx={-10} domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                      />
                      <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "#fff" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-medium text-gray-900 mb-6">Past Month Distribution</h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={10} />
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
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
