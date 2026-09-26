"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api, Announcement } from "@/lib/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertOctagon, X, CheckCircle, AlertCircle, Clock, Loader2, Megaphone } from "lucide-react";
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

  // Announcements State
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showAnnouncementsModal, setShowAnnouncementsModal] = useState(false);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);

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
    api
      .getTeacherDashboardStats()
      .then((data) => {
        setStats(data);
        if (data && typeof data.totalStudents === "number") {
          setTotalStudents(data.totalStudents);
        }
      })
      .catch(console.error);
    api.getTeacherDashboardGraph().then(setGraphData).catch(console.error);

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
                ? "bg-green-50/90 border-green-200 text-green-700"
                : "bg-red-50/90 border-red-200 text-red-700"
            }`}
          >
            {toast.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Viewport Centered Declare Class Off Modal via React Portal */}
      {mounted &&
        showClassOffModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => !classOffLoading && setShowClassOffModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white dark:bg-[#0b1120] rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <AlertOctagon className="w-5 h-5 text-red-500" /> Declare Class Off
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Notify your students immediately.</p>
                </div>
                <button
                  onClick={() => setShowClassOffModal(false)}
                  disabled={classOffLoading}
                  aria-label="Close modal"
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Date</label>
                  <Input
                    type="date"
                    value={classOffData.date}
                    onChange={(e) => setClassOffData({ ...classOffData, date: e.target.value })}
                    min={new Date().toISOString().split("T")[0]}
                    error={cancelledDates.includes(classOffData.date) ? "Class already cancelled on this date" : undefined}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Select Classes</label>
                  <div className="grid grid-cols-2 gap-3">
                    {assignedClasses.map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => toggleClassSelection(cls)}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          classOffData.classes.includes(cls)
                            ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 font-semibold"
                            : "bg-white dark:bg-[#050505] border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-600"
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Reason (Optional)</label>
                  <textarea
                    placeholder="e.g. Unwell today, will reschedule..."
                    value={classOffData.reason}
                    onChange={(e) => setClassOffData({ ...classOffData, reason: e.target.value })}
                    className="w-full h-24 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#050505] px-4 py-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none"
                  />
                </div>
              </div>

              <div className="p-6 bg-gray-50 dark:bg-slate-900/60 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowClassOffModal(false)} disabled={classOffLoading}>
                  Cancel
                </Button>
                <Button
                  onClick={handleDeclareClassOff}
                  disabled={classOffLoading}
                  className="bg-red-600 hover:bg-red-700 text-white min-w-[150px]"
                >
                  {classOffLoading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-white" /> Notifying...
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

      {/* Teacher Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="text-emerald-600 font-medium tracking-wide text-sm mb-1 uppercase">General Dashboard</p>
          <h1 className="text-4xl font-semibold tracking-tight text-gray-900 mb-2">Good Day, {username}</h1>
          <p className="text-gray-500">{date}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => setShowAnnouncementsModal(true)}
            className="bg-white border-2 border-emerald-100 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200 shadow-sm rounded-xl py-6 px-6 font-semibold transition-all flex items-center gap-2"
          >
            <Megaphone className="w-5 h-5 text-emerald-600" />
            <span>Announcements</span>
            {announcements.length > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs font-bold bg-emerald-600 text-white rounded-full">
                {announcements.length}
              </span>
            )}
          </Button>

          <Button
            onClick={() => setShowClassOffModal(true)}
            disabled={cooldownRemaining !== null && cooldownRemaining > 0}
            className="bg-white border-2 border-red-100 text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm rounded-xl py-6 px-6 font-semibold transition-all disabled:opacity-50 disabled:bg-slate-50 disabled:border-slate-200 disabled:text-slate-400"
          >
            {cooldownRemaining !== null && cooldownRemaining > 0 ? (
              <>
                <Clock className="w-5 h-5 mr-2" /> Wait {formatCooldown(cooldownRemaining)}
              </>
            ) : (
              <>
                <AlertOctagon className="w-5 h-5 mr-2" /> Cancel Class Today
              </>
            )}
          </Button>
        </motion.div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-500 mb-2">Total Students</p>
          <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
            {totalStudents !== null ? totalStudents : "..."}
          </h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-center"
        >
          <p className="text-sm font-medium text-gray-500 mb-2">Today's Attendance</p>
          {stats ? (
            <div className="flex items-center space-x-6">
              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-emerald-600">{stats.totalPresent}</h3>
                <p className="text-xs text-gray-400">Present</p>
              </div>
              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-red-500">{stats.totalAbsent}</h3>
                <p className="text-xs text-gray-400">Absent</p>
              </div>
              <div>
                <h3 className="text-3xl font-semibold tracking-tight text-blue-500">
                  {stats.overallAttendancePercentage}%
                </h3>
                <p className="text-xs text-gray-400">Overall</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Loading stats...</p>
          )}
        </motion.div>
      </div>

      {/* Attendance Trend Graph */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-20px" }}
        transition={{ delay: 0.2 }}
        className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
      >
        <p className="text-sm font-medium text-gray-500 mb-6">7-Day Attendance Trend</p>
        <div className="h-64 w-full">
          {graphData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="dayName" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9ca3af" }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9ca3af" }} />
                <Tooltip
                  contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                  cursor={{ stroke: "#e5e7eb", strokeWidth: 1, strokeDasharray: "4 4" }}
                />
                <Area
                  type="monotone"
                  dataKey="present"
                  name="Present"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorPresent)"
                />
                <Area
                  type="monotone"
                  dataKey="absent"
                  name="Absent"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fillOpacity={0.1}
                  fill="#ef4444"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">Loading graph data...</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
