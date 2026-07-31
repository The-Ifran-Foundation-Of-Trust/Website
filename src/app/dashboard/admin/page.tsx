"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, BookOpen, GraduationCap, CalendarCheck, ChevronRight } from "lucide-react";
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
} from 'recharts';
import { api } from "@/lib/api";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";

export default function AdminDashboardPage() {
<<<<<<< HEAD
  const [liveStats, setLiveStats] = useState({
    totalTeachers: 24,
    totalStudents: 156,
    libraryStudents: 89,
    attendanceTodayPercentage: 92,
  });

  useEffect(() => {
    api.getAdminDashboardStats()
      .then((res) => {
        if (res) {
          setLiveStats({
            totalTeachers: res.totalTeachers || 24,
            totalStudents: res.totalStudents || 156,
            libraryStudents: res.libraryStudents || 89,
            attendanceTodayPercentage: res.attendanceTodayPercentage || 92,
          });
        }
      })
      .catch((err) => console.error("Failed to load admin stats:", err));
  }, []);

  const stats = [
    { title: "Total Teachers", value: String(liveStats.totalTeachers), icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Total Students", value: String(liveStats.totalStudents), icon: GraduationCap, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Library Students", value: String(liveStats.libraryStudents), icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Attendance Today", value: `${liveStats.attendanceTodayPercentage}%`, icon: CalendarCheck, color: "text-amber-600", bg: "bg-amber-50" },
=======
  const [statsData, setStatsData] = useState<any>(null);

  useEffect(() => {
    api.getAdminDashboardStats().then(setStatsData).catch(console.error);
  }, []);

  const stats = [
    { title: "Total Teachers", value: statsData ? statsData.totalTeachers : "...", icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Total Students", value: statsData ? statsData.totalStudents : "...", icon: GraduationCap, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Library Students", value: statsData ? statsData.libraryStudents : "...", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Attendance Today", value: statsData ? `${statsData.attendanceTodayPercentage}%` : "...", icon: CalendarCheck, color: "text-amber-600", bg: "bg-amber-50" },
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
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

      {/* Placeholder for missing backend APIs */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center text-gray-500 py-12">
        Detailed graphs and analytics will appear here once the backend API supports them.
      </div>
    </div>
  );
}
