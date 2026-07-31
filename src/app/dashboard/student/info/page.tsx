"use client";

import { useState, useEffect } from "react";
import { User, Settings, Mail, BookOpen, Loader2, AlertCircle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { StudentSettingsModal } from "@/components/dashboard/StudentSettingsModal";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

export default function StudentInfoPage() {
  const [info, setInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const data = await api.getStudentInfo();
        setInfo(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInfo();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto space-y-8 p-8">
        <div className="flex justify-between items-center mb-8">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!info) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4 min-h-[500px]">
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

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-emerald-600" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Your Information</h1>
          </div>
          <p className="text-sm md:text-base text-gray-500">
            View your profile details and attendance history.
          </p>
        </div>
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="w-full md:w-auto inline-flex items-center justify-center px-4 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded-xl transition-colors font-medium shadow-sm"
        >
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card rounded-3xl p-6 shadow-glass-sm bg-white/60">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Username</p>
          <div className="flex items-center space-x-3">
            <User className="w-5 h-5 text-emerald-500" />
            <p className="text-lg font-bold text-gray-900">@{info.username}</p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 shadow-glass-sm bg-white/60">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Class</p>
          <div className="flex items-center space-x-3">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <p className="text-lg font-bold text-gray-900">{info.class}</p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 shadow-glass-sm bg-white/60">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Email</p>
          <div className="flex items-center space-x-3">
            <Mail className="w-5 h-5 text-orange-500" />
            <p className="text-lg font-bold text-gray-900 truncate" title={info.email}>{info.email}</p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 shadow-glass-sm bg-emerald-500 text-white">
          <p className="text-sm font-medium text-emerald-100 uppercase tracking-wider mb-1">Overall Attendance</p>
          <div className="flex items-center space-x-3">
            <p className="text-3xl font-bold text-white">{info.attendancePercentage}%</p>
          </div>
        </div>
      </div>

      {/* Animated Graph */}
      <div className="glass-card rounded-3xl p-8 shadow-glass-sm bg-white/60">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Past Attendance</h2>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={info.attendanceHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="percentage" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorPercentage)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <StudentSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}
