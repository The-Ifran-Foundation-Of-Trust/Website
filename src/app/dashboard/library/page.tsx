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

export default function LibraryDashboardPage() {
  const [marked, setMarked] = useState(false);

  useEffect(() => {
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
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Global Announcement Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 shadow-sm"
      >
        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
        <div>
          <h4 className="text-sm font-medium text-amber-900">Important Announcement</h4>
          <p className="text-sm text-amber-700 mt-1">
            The library will remain closed tomorrow due to maintenance.
          </p>
        </div>
      </motion.div>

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
              <p className="text-sm font-medium text-gray-500">Current Streak</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">12 Days</h3>
              <p className="text-xs text-orange-600 mt-1 font-medium bg-orange-50 inline-block px-2 py-0.5 rounded-full">Top 5% of readers</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-6 flex-1"
          >
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Trophy className="w-8 h-8 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Attendance Rank</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">#14</h3>
              <p className="text-xs text-gray-500 mt-1">Among all registered students</p>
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
              <AreaChart data={weeklyStatsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number | string | undefined) => [`${value ?? 0} hours`, 'Time']}
                />
                <Area type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
