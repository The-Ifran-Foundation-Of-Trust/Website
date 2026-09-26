"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api, Announcement } from "@/lib/api";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from "recharts";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { AnimatedProgressBar } from "@/components/ui/AnimatedProgressBar";
import { 
  AlertOctagon, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Loader2, 
  Megaphone,
  Users,
  UserCheck,
  TrendingUp,
  Calendar,
  Activity,
  BarChart3,
  CalendarDays
} from "lucide-react";
import { TeacherAnnouncementsModal } from "@/components/dashboard/TeacherAnnouncementsModal";

export default function TeacherDashboard() {
  const [totalStudents, setTotalStudents] = useState<number | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [graphData, setGraphData] = useState<any[]>([]);
  const [username, setUsername] = useState<string>(() =>
    typeof window !== "undefined" ? sessionStorage.getItem("username") || "Teacher" : "Teacher"
  );
  const [assignedClasses, setAssignedClasses] = useState<string[]>(["Class VI", "Class IX", "Class XI"]);
  const [mounted, setMounted] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Announcements State
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showAnnouncementsModal, setShowAnnouncementsModal] = useState(false);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);

  // Selected Chart Data Point (Intentional Click Interaction per Section 10 & 13)
  const [selectedPoint, setSelectedPoint] = useState<any | null>(null);

  // Declare Class Off State
  const [showClassOffModal, setShowClassOffModal] = useState(false);
  const [classOffLoading, setClassOffLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [classOffData, setClassOffData] = useState({
    date: new Date().toISOString().split("T")[0],
    classes: [] as string[],
    reason: "",
  });

  const [cooldownRemaining, setCooldownRemaining] = useState<number | null>(null);
  const [cancelledDates, setCancelledDates] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
    // Load Teacher Profile for Assigned Classes
    api
      .getTeacherProfile()
      .then((profile) => {
        if (profile) {
          if (profile.name) setUsername(profile.name);
          if (profile.assignedClasses && profile.assignedClasses.length > 0) {
            setAssignedClasses(profile.assignedClasses);
          }
        }
      })
      .catch(console.error);

    // Fetch Dashboard Stats & Attendance Graph (Scoped by Teacher)
    setIsLoadingStats(true);
    api
      .getTeacherDashboardStats()
      .then((data) => {
        setStats(data);
        if (data && typeof data.totalStudents === "number") {
          setTotalStudents(data.totalStudents);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoadingStats(false));

    api
      .getTeacherDashboardGraph()
      .then((data) => setGraphData(data || []))
      .catch(console.error);

    // Fetch Announcements for Teacher
    setAnnouncementsLoading(true);
    api
      .getAnnouncements("TEACHER")
      .then((data) => setAnnouncements(data || []))
      .catch(console.error)
      .finally(() => setAnnouncementsLoading(false));
  }, []);

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev === null || prev <= 0) return null;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatCooldown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const toggleClassSelection = (cls: string) => {
    setClassOffData((prev) => ({
      ...prev,
      classes: prev.classes.includes(cls)
        ? prev.classes.filter((c) => c !== cls)
        : [...prev.classes, cls],
    }));
  };

  const handleDeclareClassOff = async () => {
    if (classOffData.classes.length === 0) {
      showToast("Please select at least one class.", "error");
      return;
    }

    if (cancelledDates.includes(classOffData.date)) {
      showToast("You have already cancelled class for this date.", "error");
      return;
    }

    if (cooldownRemaining !== null && cooldownRemaining > 0) {
      showToast("Please wait for the cooldown timer.", "error");
      return;
    }

    setClassOffLoading(true);
    try {
      for (const cls of classOffData.classes) {
        await api.declareClassOff(cls, classOffData.date, classOffData.reason || "Class off declared by teacher");
      }
      setShowClassOffModal(false);
      showToast("Students have been notified via Email.", "success");

      setCooldownRemaining(5 * 60); // 5 minutes
      const newCancelledDates = [...cancelledDates, classOffData.date];
      setCancelledDates(newCancelledDates);

      // Reset form
      setClassOffData({
        date: new Date().toISOString().split("T")[0],
        classes: [],
        reason: "",
      });
    } catch (err: any) {
      showToast(err.message || "Failed to declare class off.", "error");
    } finally {
      setClassOffLoading(false);
    }
  };

  // Formatted numbers
  const formattedTotalStudents = totalStudents !== null ? String(totalStudents).padStart(2, "0") : "00";
  const formattedPresent = stats?.totalPresent !== undefined ? String(stats.totalPresent).padStart(2, "0") : "00";
  const formattedAbsent = stats?.totalAbsent !== undefined ? String(stats.totalAbsent).padStart(2, "0") : "00";
  const overallPercentage = stats?.overallAttendancePercentage !== undefined ? stats.overallAttendancePercentage : 100;

  // Composition data for Today's Present vs Absent chart
  const todayComposition = [
    { name: "Present", value: stats?.totalPresent || 0, color: "#10b981" },
    { name: "Absent", value: stats?.totalAbsent || 0, color: "#f43f5e" },
  ];
  const totalRecordedToday = (stats?.totalPresent || 0) + (stats?.totalAbsent || 0);

  return (
    <div className="w-full h-full flex flex-col pb-12 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-md ${
              toast.type === "success"
                ? "bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-50/95 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            )}
            <span className="font-semibold text-xs tracking-tight">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Viewport Centered Declare Class Off Modal via React Portal */}
      {mounted &&
        showClassOffModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => !classOffLoading && setShowClassOffModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white dark:bg-[#0b1120] rounded-3xl shadow-2xl border border-gray-200/80 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <AlertOctagon className="w-5 h-5 text-rose-500" /> Declare Class Off
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                    Notify enrolled students immediately via email.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowClassOffModal(false)}
                  disabled={classOffLoading}
                  aria-label="Close modal"
                  className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">Date</label>
                  <Input
                    type="date"
                    value={classOffData.date}
                    onChange={(e) => setClassOffData({ ...classOffData, date: e.target.value })}
                    min={new Date().toISOString().split("T")[0]}
                    error={cancelledDates.includes(classOffData.date) ? "Class already cancelled on this date" : undefined}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">Select Classes</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {assignedClasses.map((cls) => {
                      const isSelected = classOffData.classes.includes(cls);
                      return (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => toggleClassSelection(cls)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                            isSelected
                              ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 shadow-sm"
                              : "bg-white dark:bg-[#050505] border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-600"
                          }`}
                        >
                          {cls}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 ml-1">Reason (Optional)</label>
                  <textarea
                    placeholder="e.g. Unwell today, rescheduling session..."
                    value={classOffData.reason}
                    onChange={(e) => setClassOffData({ ...classOffData, reason: e.target.value })}
                    className="w-full h-20 rounded-xl border border-gray-200 dark:border-slate-700/80 bg-white dark:bg-[#050505] px-3.5 py-2.5 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-none transition-colors"
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50/80 dark:bg-slate-900/60 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-2.5">
                <Button variant="outline" size="sm" onClick={() => setShowClassOffModal(false)} disabled={classOffLoading}>
                  Cancel
                </Button>
                <Button
                  onClick={handleDeclareClassOff}
                  disabled={classOffLoading}
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700 text-white min-w-[140px] shadow-sm"
                >
                  {classOffLoading ? (
                    <div className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Notifying...</span>
                    </div>
                  ) : (
                    "Declare Class Off"
                  )}
                </Button>
              </div>
            </motion.div>
          </div>,
          document.body
        )}

      {/* Viewport Centered Teacher Announcements Modal */}
      {mounted && (
        <TeacherAnnouncementsModal
          isOpen={showAnnouncementsModal}
          onClose={() => setShowAnnouncementsModal(false)}
          announcements={announcements}
          isLoading={announcementsLoading}
        />
      )}

      {/* 1. Header (Section 8: Professional Eyebrow, Good Day, Date, Intentional Action Buttons) */}
      <motion.div 
        initial={{ opacity: 0, y: 8 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.3 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
      >
        <div>
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              General Dashboard
            </span>
          </div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            Good Day, {username}
          </motion.h1>

          {/* Date & Contextual Meta */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CalendarDays className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {date}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {assignedClasses.length} Assigned {assignedClasses.length === 1 ? "Class" : "Classes"}
            </span>
          </motion.div>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => setShowAnnouncementsModal(true)}
            variant="outline"
            size="md"
            className="rounded-xl shadow-sm text-xs font-semibold flex items-center gap-2 border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0b1120] text-slate-800 dark:text-slate-100 hover:border-emerald-400 dark:hover:border-emerald-500/50 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
          >
            <Megaphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Announcements</span>
            {announcements.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-emerald-600 text-white rounded-full">
                {announcements.length}
              </span>
            )}
          </Button>

          <Button
            onClick={() => setShowClassOffModal(true)}
            disabled={cooldownRemaining !== null && cooldownRemaining > 0}
            variant="outline"
            size="md"
            className="rounded-xl shadow-sm text-xs font-semibold flex items-center gap-2 border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-[#0b1120] text-rose-600 dark:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/30 hover:border-rose-300 disabled:opacity-50"
          >
            {cooldownRemaining !== null && cooldownRemaining > 0 ? (
              <>
                <Clock className="w-4 h-4 mr-1.5" />
                <span>Wait {formatCooldown(cooldownRemaining)}</span>
              </>
            ) : (
              <>
                <AlertOctagon className="w-4 h-4 mr-1.5" />
                <span>Cancel Class Today</span>
              </>
            )}
          </Button>
        </div>
      </motion.div>

      {/* 2. Summary Statistics (Section 9: Number Emphasis, Hierarchy, Skeletons) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {/* Card 1: Total Students */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="p-6 rounded-2xl bg-white dark:bg-[#0b1120] border border-gray-200/70 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-300/80 dark:hover:border-slate-700 transition-all duration-200 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Students
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>

          <div>
            {isLoadingStats ? (
              <div className="h-9 w-20 rounded-lg bg-slate-100 dark:bg-slate-800/80 animate-pulse mb-2" />
            ) : (
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono">
                <AnimatedNumber value={totalStudents ?? 0} />
              </h3>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Enrolled students across your assigned sections
            </p>
          </div>
        </motion.div>

        {/* Card 2: Today's Attendance Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="p-6 rounded-2xl bg-white dark:bg-[#0b1120] border border-gray-200/70 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-300/80 dark:hover:border-slate-700 transition-all duration-200 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Today's Attendance
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>

          <div>
            {isLoadingStats ? (
              <div className="h-9 w-36 rounded-lg bg-slate-100 dark:bg-slate-800/80 animate-pulse mb-2" />
            ) : (
              <div className="flex items-baseline gap-6">
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 font-mono">
                    <AnimatedNumber value={stats?.totalPresent ?? 0} />
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1.5">Present</span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-rose-500 dark:text-rose-400 font-mono">
                    <AnimatedNumber value={stats?.totalAbsent ?? 0} />
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1.5">Absent</span>
                </div>
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Live attendance recorded for current sessions
            </p>
          </div>
        </motion.div>

        {/* Card 3: Overall Attendance Health Index */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="p-6 rounded-2xl bg-white dark:bg-[#0b1120] border border-gray-200/70 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-300/80 dark:hover:border-slate-700 transition-all duration-200 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Overall Attendance
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          <div>
            {isLoadingStats ? (
              <div className="h-9 w-24 rounded-lg bg-slate-100 dark:bg-slate-800/80 animate-pulse mb-2" />
            ) : (
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono">
                  <AnimatedNumber value={overallPercentage} suffix="%" />
                </h3>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Rate</span>
              </div>
            )}

            {/* Visual Progress Bar */}
            <div className="mt-3 mb-1">
              <AnimatedProgressBar
                value={overallPercentage}
                className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden"
                barClassName="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Aggregated roster attendance health
            </p>
          </div>
        </motion.div>
      </div>

      {/* 3. Analytics Grid (Section 10, 11, 12, 13: 7-Day Trend Chart + Present vs Absent Composition) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main 7-Day Attendance Trend AreaChart (2 Cols) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-[#0b1120] border border-gray-200/70 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          {/* Chart Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  7-Day Attendance Trend
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any point to inspect session details
              </p>
            </div>

            {/* Legend & Selected Day Indicator */}
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                <span>Present</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm" />
                <span>Absent</span>
              </div>
            </div>
          </div>

          {/* Interactive Inspection Card when a point is clicked (Sections 10 & 13) */}
          <AnimatePresence>
            {selectedPoint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 overflow-hidden"
              >
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                      {selectedPoint.dayName || selectedPoint.date || "Selected Day"}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-mono">
                      Present: {selectedPoint.present ?? 0}
                    </span>
                    <span className="text-rose-500 dark:text-rose-400 font-semibold font-mono">
                      Absent: {selectedPoint.absent ?? 0}
                    </span>
                    {selectedPoint.present !== undefined && selectedPoint.absent !== undefined && (
                      <span className="text-slate-600 dark:text-slate-300 font-mono">
                        Attendance: {selectedPoint.present + selectedPoint.absent > 0
                          ? `${Math.round((selectedPoint.present / (selectedPoint.present + selectedPoint.absent)) * 100)}%`
                          : "0%"}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPoint(null)}
                    aria-label="Dismiss selection"
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chart Canvas */}
          <div className="h-64 w-full">
            {graphData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={graphData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  onClick={(e: any) => {
                    const evt = e as any;
                    if (evt && evt.activePayload && evt.activePayload.length > 0) {
                      setSelectedPoint(evt.activePayload[0].payload);
                    }
                  }}
                >
                  <defs>
                    <linearGradient id="colorTeacherPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorTeacherAbsent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800/80" />
                  <XAxis
                    dataKey="dayName"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid rgba(226, 232, 240, 0.8)",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.08)",
                      backgroundColor: "#ffffff",
                    }}
                    cursor={{ stroke: "#10b981", strokeWidth: 1, strokeDasharray: "4 4" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="Present"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorTeacherPresent)"
                    isAnimationActive={true}
                    animationDuration={650}
                    activeDot={{
                      r: 6,
                      strokeWidth: 2,
                      stroke: "#ffffff",
                      fill: "#10b981",
                      onClick: (_, event) => {
                        event.stopPropagation();
                      },
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="absent"
                    name="Absent"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorTeacherAbsent)"
                    isAnimationActive={true}
                    animationDuration={650}
                    activeDot={{
                      r: 5,
                      strokeWidth: 2,
                      stroke: "#ffffff",
                      fill: "#f43f5e",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              /* Empty state (Section 17) */
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  No attendance records recorded yet
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-xs">
                  Weekly attendance trends will appear once attendance is submitted for your assigned classes.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Side Component: Today's Present vs Absent Composition (Section 11) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.25 }}
          className="p-6 rounded-2xl bg-white dark:bg-[#0b1120] border border-gray-200/70 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Today's Ratio
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live session distribution
            </p>

            {/* Split Bar / Comparative Gauge */}
            <div className="mt-6 space-y-3">
              <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex shadow-inner">
                {totalRecordedToday > 0 ? (
                  <>
                    <div
                      className="bg-emerald-500 h-full transition-all duration-500"
                      style={{
                        width: `${Math.round(((stats?.totalPresent || 0) / totalRecordedToday) * 100)}%`,
                      }}
                      title={`Present: ${stats?.totalPresent || 0}`}
                    />
                    <div
                      className="bg-rose-500 h-full transition-all duration-500"
                      style={{
                        width: `${Math.round(((stats?.totalAbsent || 0) / totalRecordedToday) * 100)}%`,
                      }}
                      title={`Absent: ${stats?.totalAbsent || 0}`}
                    />
                  </>
                ) : (
                  <div className="bg-slate-200 dark:bg-slate-700 h-full w-full" />
                )}
              </div>

              {/* Data Rows */}
              <div className="space-y-2.5 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Present</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                      <AnimatedNumber value={stats?.totalPresent ?? 0} />
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {totalRecordedToday > 0
                        ? `${Math.round(((stats?.totalPresent || 0) / totalRecordedToday) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Absent</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                      <AnimatedNumber value={stats?.totalAbsent ?? 0} />
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {totalRecordedToday > 0
                        ? `${Math.round(((stats?.totalAbsent || 0) / totalRecordedToday) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Notice Status */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 mt-4">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Attendance records synchronize with official academic transcripts in real-time.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
