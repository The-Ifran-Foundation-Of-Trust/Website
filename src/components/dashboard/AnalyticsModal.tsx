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

          <div className="p-6 md:p-8 overflow-y-auto flex-1 flex flex-col items-center justify-center text-gray-500 py-24 text-center">
            <Activity className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Not Available</h3>
            <p className="max-w-sm">Deep analytics and attendance history for individual students will appear here once the backend API supports this feature.</p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
