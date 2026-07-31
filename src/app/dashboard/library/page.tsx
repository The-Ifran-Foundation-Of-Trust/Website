"use client";

import { motion } from "framer-motion";
import { CalendarCheck, TrendingUp, AlertCircle, Award, Trophy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { useState, useEffect } from "react";
<<<<<<< HEAD
import { api } from "@/lib/api";

const weeklyStatsData = [
  { name: 'Mon', hours: 2.5 },
  { name: 'Tue', hours: 3.8 },
  { name: 'Wed', hours: 1.2 },
  { name: 'Thu', hours: 4.5 },
  { name: 'Fri', hours: 0 },
  { name: 'Sat', hours: 5.2 },
  { name: 'Sun', hours: 3.0 },
];
=======
import { api, LibraryStats, Announcement } from "@/lib/api";
>>>>>>> 638f579d2de093283737eb766929841a0eefb986

export default function LibraryDashboardPage() {
  const [marked, setMarked] = useState(false);

  const [stats, setStats] = useState<LibraryStats | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
<<<<<<< HEAD
    // Check local storage for today's attendance in IST
    const lastMarkedDate = api.getLibraryDate();
    const todayIST = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Kolkata" });
    
    if (lastMarkedDate === todayIST) {
      setMarked(true);
    }
  }, []);

  const handleMarkAttendance = () => {
    const todayIST = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Kolkata" });
    api.setLibraryDate(todayIST);
    setMarked(true);
=======
    api.checkLibraryAttendance().then(data => setMarked(data.marked)).catch(console.error);
    api.getLibraryStats().then(data => setStats(data)).catch(console.error);
    api.getAnnouncements().then(data => setAnnouncements(data)).catch(console.error);
  }, []);

  const handleMarkAttendance = async () => {
    try {
      await api.markLibraryAttendance();
      setMarked(true);
      // Refresh stats
      const newStats = await api.getLibraryStats();
      setStats(newStats);
    } catch (err) {
      console.error(err);
      alert("Failed to mark attendance.");
    }
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Global Announcement Banner */}
      {announcements.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 shadow-sm"
        >
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-amber-900">{announcements[0].title}</h4>
            <p className="text-sm text-amber-700 mt-1">
              {announcements[0].content}
            </p>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2"
      >
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Library Dashboard</h1>
        <p className="text-gray-500">Welcome to your digital reading lounge.</p>
      </motion.div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          variant="primary" 
          onClick={handleMarkAttendance}
          disabled={marked}
          className={`flex-1 flex items-center justify-center py-6 text-xl h-auto transition-all ${marked ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'} shadow-xl`}
        >
          <CalendarCheck className="w-7 h-7 mr-3" />
          {marked ? 'Attendance Marked!' : 'Mark Attendance'}
        </Button>
        <Button 
          variant="outline" 
          className="flex-1 flex items-center justify-center bg-white shadow-md py-6 text-lg h-auto"
        >
          <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
          Your Weekly Stats
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Streak & Rank Cards */}
        <div className="space-y-6 flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-6"
          >
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
              <Award className="w-8 h-8 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Current Streak</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">{stats?.streak || 0}</span>
                <span className="text-sm font-medium text-gray-500">Days</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-6"
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center">
              <Trophy className="w-7 h-7 text-amber-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Global Rank</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">#{stats?.rank || "-"}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Weekly Stats Graph */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
            Hours Studied (This Week)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.weeklyStats || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
<<<<<<< HEAD
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`${value ?? 0} hours`, 'Time']}
=======
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorHours)" 
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
