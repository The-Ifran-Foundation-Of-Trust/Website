"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from "framer-motion";
import { Calendar, Flame, AlertCircle, Loader2, Megaphone, Clock } from "lucide-react";
import { HoverCard } from "@/components/ui/HoverCard";
import { api, Announcement } from "@/lib/api";

const COLORS = {
  attended: "#10b981", // Emerald 500
  absent: "#f97316", // Orange 500
  upcoming: "#e5e7eb" // Gray 200
};

export default function StudentDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsData, announcementsData] = await Promise.all([
          api.getStudentDashboardStats(),
          api.getAnnouncements()
        ]);
        setStats(statsData);
        setAnnouncements(announcementsData || []);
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

  const now = Date.now();

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
      </div>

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

      {/* Announcements Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
        className="w-full mt-8"
      >
        <HoverCard className="rounded-3xl p-8 shadow-glass-sm bg-white/60">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
              <Megaphone className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Class Announcements</h2>
          </div>

          {announcements && announcements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col hover:border-purple-200 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{announcement.title}</h3>
                    {announcement.title.toLowerCase().includes('off') && (
                      <span className="px-2.5 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-full">Class Off</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2 flex-1">{announcement.content}</p>
                  <div className="flex items-center text-xs text-gray-400 font-medium mt-auto">
                    <Clock className="w-3.5 h-3.5 mr-1.5" />
                    {new Date(announcement.createdAt || now).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                <Megaphone className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-medium">No Announcements</h3>
              <p className="text-sm text-gray-500 mt-1">You're all caught up for today!</p>
            </div>
          )}
        </HoverCard>
      </motion.div>
    </div>
  );
}
