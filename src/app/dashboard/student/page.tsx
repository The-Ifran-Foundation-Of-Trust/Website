"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { motion } from "framer-motion";
import { Calendar, Flame, AlertCircle, Loader2, Megaphone, Clock, AlertOctagon, Info } from "lucide-react";
import { HoverCard } from "@/components/ui/HoverCard";
import { api, Announcement } from "@/lib/api";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

const COLORS = {
  attended: "#10b981", // Emerald 500
  absent: "#ef4444",   // Red 500
};

export default function StudentDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [classOffNotices, setClassOffNotices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const statsData = await api.getStudentDashboardStats();
        setStats(statsData);

        const studentClass = statsData?.class;
        const [announcementsData, classOffsData] = await Promise.all([
          api.getAnnouncements("STUDENT", studentClass).catch(() => []),
          api.getStudentClassAnnouncements().catch(() => []),
        ]);

        setAnnouncements(announcementsData || []);
        setClassOffNotices(classOffsData || []);
      } catch (err) {
        console.error("Failed to fetch student dashboard data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4 min-h-[400px]">
        <AlertCircle className="w-12 h-12 text-orange-500" />
        <h2 className="text-2xl font-bold text-gray-900">Academic Profile Pending</h2>
        <p className="text-gray-500 max-w-md text-center text-sm">
          Your account has been approved, but your academic roster profile is being synchronized. Please refresh shortly.
        </p>
      </div>
    );
  }

  const pieData = [
    { name: "Attended", value: stats.pieChart ? stats.pieChart.attended : 0, color: COLORS.attended },
    { name: "Absent", value: stats.pieChart ? stats.pieChart.absent : 0, color: COLORS.absent },
  ];

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-12">
      {/* Welcome Header */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
        >
          Good Day, <span className="text-emerald-600 dark:text-emerald-400">{stats.name ? stats.name.split(" ")[0] : "Student"}</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="text-gray-500 dark:text-slate-400 mt-1 font-medium"
        >
          {currentDate}
        </motion.p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <HoverCard className="rounded-3xl p-6 shadow-sm bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800 flex flex-col justify-center h-full">
            <div className="flex items-center space-x-4 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-slate-400">Classes Attended</p>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white font-mono">
                  <AnimatedNumber value={stats.monthlyClassesAttended ?? 0} />
                </h3>
              </div>
            </div>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">Enrolled in {stats.class || "Academic Roster"}</p>
          </HoverCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <HoverCard className="rounded-3xl p-6 shadow-sm bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800 flex flex-col justify-center h-full">
            <div className="flex items-center space-x-4 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-500 dark:text-amber-400">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-slate-400">Current Streak</p>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white font-mono">
                  <AnimatedNumber value={stats.currentStreak ?? 0} /> <span className="text-sm font-medium text-gray-400 dark:text-slate-500 font-sans">days</span>
                </h3>
              </div>
            </div>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">Active consecutive present days</p>
          </HoverCard>
        </motion.div>

        {/* Enhanced Friday Holiday Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <HoverCard className="rounded-3xl p-6 shadow-sm bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/40 dark:from-indigo-950/20 dark:via-[#0b1120] dark:to-purple-950/20 border border-indigo-100/70 dark:border-indigo-900/30 flex flex-col justify-center h-full">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 uppercase tracking-wider">
                  Weekly Holiday
                </span>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm mt-0.5">Friday Weekly Holiday</h4>
              </div>
            </div>
            <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed mt-1">
              Attendance is not counted on Fridays. Fridays are observed holidays and never penalize your streak or attendance rate.
            </p>
          </HoverCard>
        </motion.div>
      </div>

      {/* Donut Chart: Attended vs Absent Strictly */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <HoverCard className="rounded-3xl p-8 shadow-sm bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="w-full md:w-1/2">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Attendance Breakdown</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Current monthly ratio between attended and absent sessions</p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-emerald-500 mr-3" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      Attended (<AnimatedNumber value={pieData[0].value} />)
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">Total sessions present</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-red-500 mr-3" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      Absent (<AnimatedNumber value={pieData[1].value} />)
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">Total sessions missed</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 h-64 flex items-center justify-center mt-6 md:mt-0">
              {pieData[0].value === 0 && pieData[1].value === 0 ? (
                <div className="text-sm text-gray-400 dark:text-slate-500">No attendance marked this month yet.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                      isAnimationActive={true}
                      animationDuration={650}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "1rem",
                        border: "1px solid rgba(226, 232, 240, 0.8)",
                        backgroundColor: "#ffffff",
                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </HoverCard>
      </motion.div>

      {/* Class Announcements & Class Off Feed */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <HoverCard className="rounded-3xl p-8 shadow-sm bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Class & Institute Notices</h2>
                <p className="text-xs text-gray-400 dark:text-slate-500">Announcements and declared class-off notices for your grade</p>
              </div>
            </div>
          </div>

          {classOffNotices.length === 0 && announcements.length === 0 ? (
            <div className="w-full py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-slate-900/60 flex items-center justify-center mb-4">
                <Megaphone className="w-8 h-8 text-gray-300 dark:text-slate-600" />
              </div>
              <h3 className="text-gray-900 dark:text-white font-semibold text-sm">No Active Announcements</h3>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">You are all caught up with your schedule!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Class Off Declarations */}
              {classOffNotices.map((notice, idx) => (
                <div
                  key={`off-${notice.id || idx}`}
                  className="p-5 rounded-2xl bg-gradient-to-br from-red-50/60 to-rose-50/30 dark:from-red-950/20 dark:to-rose-950/10 border border-red-200/80 dark:border-red-900/40 shadow-sm flex flex-col"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-bold rounded-full">
                      <AlertOctagon className="w-3.5 h-3.5 mr-1" /> Class Off Declaration
                    </span>
                    <span className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                      {notice.cancellationDate}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm mt-1">
                    No Class for {notice.className}
                  </h4>
                  <p className="text-xs text-gray-700 dark:text-slate-300 mt-1 leading-relaxed flex-1">
                    {notice.reason || "Class off declared by assigned teacher."}
                  </p>
                  <div className="flex items-center text-[10px] text-gray-400 dark:text-slate-500 font-medium mt-3 pt-2 border-t border-red-100 dark:border-red-900/30">
                    <Clock className="w-3 h-3 mr-1" />
                    Declared by @{notice.declaredByTeacherUsername || "Teacher"}
                  </div>
                </div>
              ))}

              {/* General Announcements */}
              {announcements.map((ann) => (
                <div
                  key={`ann-${ann.id}`}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col hover:border-emerald-200 dark:hover:border-emerald-800/40 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-1">{ann.title}</h4>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                      {ann.targetAudience || "General"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-slate-300 mb-3 line-clamp-2 leading-relaxed flex-1">{ann.content}</p>
                  <div className="flex items-center text-[11px] text-gray-400 dark:text-slate-500 font-medium mt-auto">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(ann.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </HoverCard>
      </motion.div>
    </div>
  );
}
