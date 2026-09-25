"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Clock, Users, ArrowRight, TrendingUp, Save, CheckCircle2, AlertCircle, Loader2, LogIn, LogOut } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function LibraryAttendancePage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Operating Schedule State
  const [openTime, setOpenTime] = useState("08:00");
  const [closeTime, setCloseTime] = useState("20:00");
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [scheduleFeedback, setScheduleFeedback] = useState<string | null>(null);

  const fetchAttendanceData = async () => {
    setIsLoading(true);
    try {
      const [attData, hoursData] = await Promise.all([
        api.getAdminLibraryAttendance().catch(() => null),
        api.getLibraryOperatingHours().catch(() => null),
      ]);
      setData(attData);
      if (hoursData) {
        if (hoursData.openTime) setOpenTime(hoursData.openTime);
        if (hoursData.closeTime) setCloseTime(hoursData.closeTime);
      }
    } catch (err) {
      console.error("Failed to fetch library admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const handleSaveSchedule = async () => {
    setIsSavingSchedule(true);
    setScheduleFeedback(null);
    try {
      await api.updateLibraryOperatingHours(openTime, closeTime);
      setScheduleFeedback("Operating schedule updated successfully!");
      setTimeout(() => setScheduleFeedback(null), 3000);
    } catch (err: any) {
      setScheduleFeedback(err.message || "Failed to update schedule.");
    } finally {
      setIsSavingSchedule(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Library Attendance & Schedule</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Library Operations & Attendance
          </motion.h1>
        </div>
      </div>

      {/* Operating Schedule Configuration Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              Library Operating Hours Policy
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Sessions outside these hours are rejected. Student study visits automatically clamp to closing time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-500">Opens:</label>
              <input
                type="time"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 bg-gray-50 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-500">Closes:</label>
              <input
                type="time"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 bg-gray-50 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <button
              onClick={handleSaveSchedule}
              disabled={isSavingSchedule}
              className="inline-flex items-center px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              {isSavingSchedule ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-1.5" /> Save Hours
                </>
              )}
            </button>
          </div>
        </div>

        {scheduleFeedback && (
          <div className="mt-3 text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {scheduleFeedback}
          </div>
        )}
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Today's Visits</span>
              <span className="text-3xl font-bold text-gray-900 mt-1">
                {isLoading ? "-" : data?.todayVisits ?? 0}
              </span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Weekly Visits</span>
              <span className="text-3xl font-bold text-gray-900 mt-1">
                {isLoading ? "-" : data?.weeklyVisits ?? 0}
              </span>
            </div>
          </div>

          {/* Graph */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-6 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2 text-purple-600" />
              Visits (Past Week)
            </h3>
            <div className="h-[280px] w-full">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.weeklyData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVisits2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Area type="monotone" dataKey="visits" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits2)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </motion.div>

        {/* Live Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col h-full"
        >
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center">
              <Users className="w-4 h-4 mr-2 text-purple-600" />
              Live Activity
            </h3>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="py-12 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : !data?.liveActivity || data.liveActivity.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                No recent activity recorded today.
              </div>
            ) : (
              data.liveActivity.map((activity: any) => {
                const isEntered = activity.action === "entered";
                return (
                  <div
                    key={activity.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      isEntered
                        ? "bg-emerald-500/[0.07] border-emerald-500/20 hover:bg-emerald-500/[0.12]"
                        : "bg-rose-500/[0.07] border-rose-500/20 hover:bg-rose-500/[0.12]"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                          isEntered
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.35)]"
                            : "bg-rose-500/15 border-rose-500/30 text-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.35)]"
                        }`}
                      >
                        {isEntered ? <LogIn className="w-4 h-4" /> : <LogOut className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-gray-900 truncate">
                          {activity.user}{activity.username ? ` (@${activity.username})` : ""}:
                        </h4>
                        <p
                          className={`text-[11px] font-semibold mt-0.5 ${
                            isEntered ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {isEntered ? "Entered: " : "Exited: "}
                          <span className="font-normal text-gray-700">
                            {activity.timestamp || `${activity.time}, ${activity.date}`}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
