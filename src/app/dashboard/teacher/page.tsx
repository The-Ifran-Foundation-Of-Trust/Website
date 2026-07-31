"use client";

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
  );
}
