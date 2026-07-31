"use client";

<<<<<<< HEAD
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AttendanceGraph } from "@/components/dashboard/AttendanceGraph";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/Skeleton";

export default function TeacherDashboard() {
  const [stats, setStats] = useState<{ totalPresent: number; totalAbsent: number; overallAttendancePercentage: number } | null>(null);
  const [profile, setProfile] = useState<{ name: string; assignedClasses: string[] } | null>(null);

  useEffect(() => {
    api.getTeacherDashboardStats()
      .then(setStats)
      .catch((err) => console.error("Failed to load teacher stats:", err));

    api.getTeacherProfile()
      .then((data) => setProfile(data))
      .catch((err) => console.error("Failed to load teacher profile:", err));
  }, []);

=======
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api, Student } from "@/lib/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TeacherDashboard() {
  const [totalStudents, setTotalStudents] = useState<number | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [graphData, setGraphData] = useState<any[]>([]);
  const [username, setUsername] = useState<string>("Teacher");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = sessionStorage.getItem("username");
      if (storedName) setUsername(storedName);
    }
    
    api.getStudents().then(students => setTotalStudents(students.length)).catch(console.error);
    api.getTeacherDashboardStats().then(setStats).catch(console.error);
    api.getTeacherDashboardGraph().then(setGraphData).catch(console.error);
  }, []);
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const totalStudents = stats ? stats.totalPresent + stats.totalAbsent : 0;
  const presentToday = stats ? stats.totalPresent : 0;
  const absentToday = stats ? stats.totalAbsent : 0;
  const attendancePct = stats ? `${stats.overallAttendancePercentage}%` : "0%";

  return (
    <main className="w-full h-full flex flex-col pb-12">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-10"
      >
        <p className="text-emerald-600 font-medium tracking-wide text-sm mb-1 uppercase">General Dashboard</p>
<<<<<<< HEAD
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900 mb-2">
          Good Morning, {profile?.name || "Teacher"}
        </h1>
        <div className="flex items-center gap-3 text-gray-500">
          <span>{date}</span>
          {profile?.assignedClasses && profile.assignedClasses.length > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              Assigned: {profile.assignedClasses.join(", ")}
            </span>
          )}
        </div>
      </motion.header>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Total Students", value: String(totalStudents) },
          { label: "Present Today", value: String(presentToday), trend: "+2%" },
          { label: "Absent Today", value: String(absentToday), trend: "-1%" },
          { label: "Attendance %", value: attendancePct },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ delay: 0.1 * i, duration: 0.4 }}
            className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <p className="text-sm font-medium text-gray-500 mb-2">{stat.label}</p>
            <div className="flex items-end justify-between">
              {stats === null ? (
                <Skeleton className="h-9 w-20" />
              ) : (
                <h3 className="text-3xl font-semibold tracking-tight text-gray-900">{stat.value}</h3>
              )}
              {stat.trend && (
                <span className={`text-sm font-medium ${stat.trend.startsWith("+") ? "text-emerald-600" : "text-rose-500"}`}>
                  {stat.trend}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </section>

      <AttendanceGraph />
    </main>
=======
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

      {/* Attendance Trend Graph */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-20px" }}
        transition={{ delay: 0.2 }}
        className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
      >
        <p className="text-sm font-medium text-gray-500 mb-6">7-Day Attendance Trend</p>
        <div className="h-64 w-full">
          {graphData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="dayName" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#e5e7eb', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="present" name="Present" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPresent)" />
                <Area type="monotone" dataKey="absent" name="Absent" stroke="#ef4444" strokeWidth={2} fillOpacity={0.1} fill="#ef4444" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              Loading graph data...
            </div>
          )}
        </div>
      </motion.div>
    </div>
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
  );
}
