"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Calendar, Flame, AlertCircle, Loader2, BookOpen, Clock, CheckCircle2, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { RankNameplate } from "@/components/ui/RankNameplate";
import { Button } from "@/components/ui/Button";

const COLORS = {
  attended: "#10b981", 
  absent: "#f97316", 
  upcoming: "#e5e7eb" 
};

const SCHEDULE = [
  { time: "09:00 AM", subject: "Mathematics", teacher: "Mr. Rajesh Kumar", status: "past" },
  { time: "10:30 AM", subject: "Physics", teacher: "Mrs. Sharma", status: "active" },
  { time: "12:00 PM", subject: "Lunch Break", teacher: "-", status: "upcoming" },
  { time: "01:00 PM", subject: "Computer Science", teacher: "Mr. Verma", status: "upcoming" },
];

const LIBRARY_BOOKS = [
  { title: "Advanced Mathematics", due: "Due in 2 days", gradient: "from-blue-500 to-indigo-600" },
  { title: "Physics Vol. 2", due: "Due in 5 days", gradient: "from-purple-500 to-fuchsia-600" },
  { title: "History of World War II", due: "Overdue", gradient: "from-rose-500 to-red-600" },
];

export default function StudentDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [attendanceMarked, setAttendanceMarked] = useState(false);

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

  if (!stats) return null;

  const pieData = [
    { name: 'Attended', value: stats.pieChart.attended, color: COLORS.attended },
    { name: 'Absent', value: stats.pieChart.absent, color: COLORS.absent },
    { name: 'Upcoming', value: stats.pieChart.upcoming, color: COLORS.upcoming },
  ];

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-12">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Good Morning, <span className="text-emerald-600">{stats.name.split(" ")[0]}</span>
          </h1>
          <p className="text-gray-500 mt-1 font-medium">{currentDate}</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Button 
            size="lg" 
            variant={attendanceMarked ? "secondary" : "primary"}
            onClick={() => setAttendanceMarked(true)}
            disabled={attendanceMarked}
            className={`w-full md:w-auto shadow-xl ${attendanceMarked ? 'bg-emerald-50 text-emerald-700' : 'bg-gradient-to-r from-emerald-500 to-emerald-600'}`}
          >
            {attendanceMarked ? (
              <><CheckCircle2 className="w-5 h-5 mr-2" /> Attendance Marked</>
            ) : (
              <><Flame className="w-5 h-5 mr-2" /> Mark Daily Attendance</>
            )}
          </Button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Rank Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-1 glass-card rounded-[2rem] p-4 shadow-glass-sm bg-white/60 flex flex-col justify-center border border-white"
        >
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 px-2">Your Current Rank</p>
          <div className="w-full">
            <RankNameplate rank={2} name={stats.name} attendance={92} />
          </div>
        </motion.div>

        {/* Streak Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-[2rem] p-6 shadow-glass-sm bg-white/60 flex flex-col justify-center border border-white"
        >
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shadow-inner">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Current Streak</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">{stats.currentStreak}</span>
                <span className="text-sm font-medium text-gray-500">Days</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Library Points */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-[2rem] p-6 shadow-glass-sm bg-white/60 flex flex-col justify-center border border-white"
        >
          <div className="flex items-center space-x-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Library Points</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">450</span>
                <span className="text-sm font-medium text-gray-500">Pts</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-1 glass-card rounded-[2rem] p-8 shadow-glass-sm bg-white/80 border border-white"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">Today's Schedule</h2>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="relative pl-6 space-y-8 before:absolute before:inset-0 before:ml-[11px] before:w-0.5 before:-translate-x-px before:bg-gray-200">
            {SCHEDULE.map((item, i) => (
              <div key={i} className="relative">
                {/* Dot */}
                <div className={`absolute -left-8 w-5 h-5 rounded-full border-4 border-white ${
                  item.status === 'past' ? 'bg-gray-300' :
                  item.status === 'active' ? 'bg-emerald-500 animate-pulse' :
                  'bg-emerald-200'
                }`} />
                
                <div className={`pl-2 ${item.status === 'past' ? 'opacity-50' : ''}`}>
                  <p className="text-xs font-semibold text-emerald-600 mb-1">{item.time}</p>
                  <h3 className="text-sm font-bold text-gray-900 mb-0.5">{item.subject}</h3>
                  <p className="text-xs text-gray-500">{item.teacher}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Pie Chart Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2 glass-card rounded-[2rem] p-8 shadow-glass-sm bg-white/80 border border-white flex flex-col"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">Attendance Overview</h2>
          
          <div className="flex-1 flex flex-col md:flex-row items-center justify-center">
            <div className="w-full md:w-1/2 h-[280px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-4xl font-bold text-gray-900">
                  {Math.round((stats.pieChart.attended / (stats.pieChart.attended + stats.pieChart.absent)) * 100)}%
                </span>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-1">Present</span>
              </div>
            </div>

            <div className="w-full md:w-1/2 mt-8 md:mt-0 md:pl-12 space-y-5">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-emerald-500 mr-4 shadow-sm" />
                <div>
                  <p className="font-semibold text-gray-900">Attended</p>
                  <p className="text-xs text-gray-500">{stats.pieChart.attended} Classes</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-orange-500 mr-4 shadow-sm" />
                <div>
                  <p className="font-semibold text-gray-900">Absent</p>
                  <p className="text-xs text-gray-500">{stats.pieChart.absent} Classes</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-gray-200 mr-4 shadow-sm" />
                <div>
                  <p className="font-semibold text-gray-900">Upcoming</p>
                  <p className="text-xs text-gray-500">{stats.pieChart.upcoming} Classes</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Library Books Row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="pt-4"
      >
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-xl font-bold text-gray-900">Recent Library Books</h2>
          <button className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center">
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        
        <div className="flex overflow-x-auto space-x-6 pb-6 px-2 no-scrollbar">
          {LIBRARY_BOOKS.map((book, i) => (
            <div key={i} className="flex-none w-[200px] group cursor-pointer">
              <div className={`w-full h-[280px] rounded-2xl bg-gradient-to-br ${book.gradient} shadow-lg shadow-gray-200/50 mb-3 relative overflow-hidden transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-xl`}>
                {/* Book Design Mock */}
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                <div className="absolute left-4 top-0 bottom-0 w-px bg-white/20" />
                <div className="p-4 pt-12">
                  <h3 className="text-white font-bold text-lg leading-tight">{book.title}</h3>
                </div>
              </div>
              <p className="font-semibold text-gray-900 text-sm truncate">{book.title}</p>
              <p className={`text-xs font-medium mt-0.5 ${book.due === 'Overdue' ? 'text-rose-500' : 'text-gray-500'}`}>
                {book.due}
              </p>
            </div>
          ))}
          
          {/* Add New Book Blank Card */}
          <div className="flex-none w-[200px] group cursor-pointer flex flex-col">
            <div className="w-full h-[280px] rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 flex flex-col items-center justify-center mb-3 transition-colors group-hover:bg-emerald-50 group-hover:border-emerald-200 group-hover:text-emerald-600 text-gray-400">
              <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-2 text-inherit">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold">Browse Library</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
