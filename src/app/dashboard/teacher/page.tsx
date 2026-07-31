"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api, Student } from "@/lib/api";

export default function TeacherDashboard() {
  const [totalStudents, setTotalStudents] = useState<number | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [username, setUsername] = useState<string>("Teacher");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = sessionStorage.getItem("username");
      if (storedName) setUsername(storedName);
    }
    
    api.getStudents().then(students => setTotalStudents(students.length)).catch(console.error);
    api.getTeacherDashboardStats().then(setStats).catch(console.error);
  }, []);
  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="w-full h-full flex flex-col pb-12">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-10"
      >
        <p className="text-emerald-600 font-medium tracking-wide text-sm mb-1 uppercase">General Dashboard</p>
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900 mb-2">Good Morning, {username}</h1>
        <p className="text-gray-500">{date}</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-500 mb-2">Total Students</p>
          <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
            {totalStudents !== null ? totalStudents : "..."}
          </h3>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-center"
        >
          <p className="text-sm font-medium text-gray-500 mb-2">Today's Attendance</p>
          {stats ? (
            <div className="flex items-center space-x-6">
              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-emerald-600">{stats.totalPresent}</h3>
                <p className="text-xs text-gray-400">Present</p>
              </div>
              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-red-500">{stats.totalAbsent}</h3>
                <p className="text-xs text-gray-400">Absent</p>
              </div>
              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-blue-500">{stats.overallAttendancePercentage}%</h3>
                <p className="text-xs text-gray-400">Overall</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Loading stats...</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
