"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from "framer-motion";
import { Calendar, Flame, AlertCircle, Loader2 } from "lucide-react";
import { HoverCard } from "@/components/ui/HoverCard";
import { api } from "@/lib/api";

const COLORS = {
  attended: "#10b981", // Emerald 500
  absent: "#f97316", // Orange 500
  upcoming: "#e5e7eb" // Gray 200
};

export default function StudentDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getStudentDashboardStats();
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
        <AlertCircle className="w-12 h-12 text-orange-500" />
        <h2 className="text-2xl font-bold text-gray-900">Academic Profile Pending</h2>
        <p className="text-gray-500 max-w-md text-center">
          Your account has been approved, but an administrator has not yet assigned you to a class or created your academic profile in the system.
        </p>
        <div className="mt-6 p-4 bg-orange-50 border border-orange-100 rounded-xl">
          <p className="text-sm text-orange-800 font-medium text-center">
            Note: You can contact the developers or administrators about this error to get your profile fully activated.
          </p>
        </div>
      </div>
    );
  }

  const pieData = [
    { name: 'Attended', value: stats.pieChart.attended, color: COLORS.attended },
    { name: 'Absent', value: stats.pieChart.absent, color: COLORS.absent },
    { name: 'Upcoming', value: stats.pieChart.upcoming, color: COLORS.upcoming },
  ];

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <main className="w-full max-w-6xl mx-auto space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          Good Morning, <span className="text-emerald-600">{stats.name.split(" ")[0]}</span>
        </h1>
        <p className="text-gray-500 mt-1 font-medium">{currentDate}</p>
      </motion.div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Stat Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <HoverCard className="rounded-3xl p-6 shadow-glass-sm bg-white/60 flex flex-col justify-center h-full">
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Monthly Attendance</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">{stats.monthlyClassesAttended}</span>
                <span className="text-sm font-medium text-gray-500">Classes Attended</span>
              </div>
            </div>
          </div>
        </HoverCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
        >
          <HoverCard className="rounded-3xl p-6 shadow-glass-sm bg-white/60 flex flex-col justify-center h-full">
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Current Streak</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">{stats.currentStreak}</span>
                <span className="text-sm font-medium text-gray-500">Day Streak</span>
              </div>
            </div>
          </div>
        </HoverCard>
        </motion.div>
      </section>

      {/* Pie Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="lg:col-span-2"
        >
          <HoverCard className="rounded-3xl p-8 shadow-glass-sm bg-white/60 h-full">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Attendance Overview</h2>
          
          <div className="flex flex-col md:flex-row items-center">
            {/* Chart */}
            <div className="w-full md:w-1/2 h-64 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Inner text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-gray-900">
                  {Math.round((stats.pieChart.attended / (stats.pieChart.attended + stats.pieChart.absent)) * 100)}%
                </span>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Present</span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full md:w-1/2 mt-8 md:mt-0 md:pl-8 space-y-4">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-emerald-500 mr-3" />
                <div>
                  <p className="font-semibold text-gray-900">Attended</p>
                  <p className="text-xs text-gray-500">Classes you were present in</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-orange-500 mr-3" />
                <div>
                  <p className="font-semibold text-gray-900">Absent</p>
                  <p className="text-xs text-gray-500">Classes you missed</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-gray-200 mr-3" />
                <div>
                  <p className="font-semibold text-gray-900">Upcoming</p>
                  <p className="text-xs text-gray-500">Scheduled future classes</p>
                </div>
              </div>
            </div>
          </div>
        </HoverCard>
        </motion.div>

        {/* Holiday Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
        >
          <HoverCard className="rounded-3xl p-6 shadow-glass-sm bg-white/60 flex flex-col items-center justify-center text-center space-y-4 h-full">
          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-indigo-500" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-lg">Friday is Weekly Holiday</h3>
            <p className="text-sm text-gray-500 mt-2">
              Attendance is not counted on Fridays. Fridays do not affect your streak or percentage.
            </p>
          </div>
          </HoverCard>
        </motion.div>
      </div>
    </main>
  );
}
