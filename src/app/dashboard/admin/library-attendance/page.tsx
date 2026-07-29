"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Clock, Users, ArrowRight, ArrowLeft, TrendingUp } from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { api } from "@/lib/api";

export default function LibraryAttendancePage() {
  const [stats, setStats] = useState({
    todayVisits: 45,
    weeklyVisits: 1110,
    liveActivity: [
      { id: 1, user: "Ahmed", action: "entered", time: "09:31 AM", date: "Today" },
      { id: 2, user: "Anaya", action: "exited", time: "11:02 AM", date: "Today" },
      { id: 3, user: "Rahul", action: "entered", time: "12:44 PM", date: "Today" },
      { id: 4, user: "Sara", action: "entered", time: "01:15 PM", date: "Today" },
    ],
    weeklyData: [
      { name: 'Mon', visits: 120 },
      { name: 'Tue', visits: 135 },
      { name: 'Wed', visits: 150 },
      { name: 'Thu', visits: 125 },
      { name: 'Fri', visits: 180 },
      { name: 'Sat', visits: 210 },
      { name: 'Sun', visits: 190 },
    ],
  });

  useEffect(() => {
    api.getAdminLibraryAttendance()
      .then((res) => {
        if (res) {
          setStats({
            todayVisits: res.todayVisits || 45,
            weeklyVisits: res.weeklyVisits || 1110,
            liveActivity: res.liveActivity && res.liveActivity.length > 0 ? res.liveActivity : stats.liveActivity,
            weeklyData: res.weeklyData && res.weeklyData.length > 0 ? res.weeklyData : stats.weeklyData,
          });
        }
      })
      .catch((err) => console.error("Failed to load admin library attendance:", err));
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Library Attendance</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Library Activity
          </motion.h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <span className="text-sm font-medium text-gray-500">Today's Visits</span>
              <span className="text-2xl font-bold text-gray-900 mt-1">{stats.todayVisits}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <span className="text-sm font-medium text-gray-500">Weekly Visits</span>
              <span className="text-2xl font-bold text-gray-900 mt-1">{stats.weeklyVisits}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <span className="text-sm font-medium text-gray-500">Peak Hour</span>
              <span className="text-2xl font-bold text-gray-900 mt-1">2 PM</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <span className="text-sm font-medium text-gray-500">Avg. Stay</span>
              <span className="text-2xl font-bold text-gray-900 mt-1">2h 15m</span>
            </div>
          </div>

          {/* Graph */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
              Visits (Past Week)
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVisits2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="visits" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Live Feed */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full overflow-hidden"
        >
          <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse mr-2"></div>
              Live Activity
            </h3>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Active</span>
          </div>
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="space-y-4">
              {stats.liveActivity.map((act) => (
                <div key={act.id} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    act.action === "entered" ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                  }`}>
                    {act.action === "entered" ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {act.user} <span className="font-normal text-gray-500">{act.action} library</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {act.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
