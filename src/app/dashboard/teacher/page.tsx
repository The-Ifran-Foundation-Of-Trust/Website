"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, Student } from "@/lib/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertOctagon, X, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { StudentApprovalsPanel } from "@/components/dashboard/StudentApprovalsPanel";

export default function TeacherDashboard() {
  const [totalStudents, setTotalStudents] = useState<number | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [graphData, setGraphData] = useState<any[]>([]);
  const [username, setUsername] = useState<string>("Teacher");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = sessionStorage.getItem("username");
      if (storedName) setUsername(storedName);
    }
    
    api.getStudents().then(students => setTotalStudents(students.length)).catch(console.error);
    api.getTeacherDashboardStats().then(setStats).catch(console.error);
    api.getTeacherDashboardGraph().then(setGraphData).catch(console.error);
  }, []);
  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Declare Class Off State
  const [showClassOffModal, setShowClassOffModal] = useState(false);
  const [classOffLoading, setClassOffLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  
  const [classOffData, setClassOffData] = useState({
    date: new Date().toISOString().split('T')[0],
    classes: [] as string[],
    reason: "",
  });
  
  const [cooldownRemaining, setCooldownRemaining] = useState<number | null>(null);
  const [cancelledDates, setCancelledDates] = useState<string[]>([]);

  // Using hardcoded classes for now, or could fetch from profile
  const AVAILABLE_CLASSES = ["Class VI", "Class IX", "Class XI"];

  useEffect(() => {
    // Check cooldown on mount
    const lastCancelTime = localStorage.getItem("lastClassOffTime");
    const storedCancelledDates = localStorage.getItem("cancelledDates");
    
    if (storedCancelledDates) {
      setCancelledDates(JSON.parse(storedCancelledDates));
    }

    if (lastCancelTime) {
      const timePassed = Date.now() - parseInt(lastCancelTime);
      const fiveMinutes = 5 * 60 * 1000;
      if (timePassed < fiveMinutes) {
        setCooldownRemaining(Math.ceil((fiveMinutes - timePassed) / 1000));
      }
    }

    const timer = setInterval(() => {
      setCooldownRemaining(prev => {
        if (prev === null || prev <= 0) return null;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatCooldown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const toggleClassSelection = (cls: string) => {
    setClassOffData(prev => ({
      ...prev,
      classes: prev.classes.includes(cls) 
        ? prev.classes.filter(c => c !== cls)
        : [...prev.classes, cls]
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
      await api.declareClassOff(classOffData.date, classOffData.classes);
      setShowClassOffModal(false);
      showToast("Students have been notified via Email.", "success");
      
      // Update local storage guards
      const now = Date.now();
      localStorage.setItem("lastClassOffTime", now.toString());
      setCooldownRemaining(5 * 60); // 5 minutes

      const newCancelledDates = [...cancelledDates, classOffData.date];
      setCancelledDates(newCancelledDates);
      localStorage.setItem("cancelledDates", JSON.stringify(newCancelledDates));

      // Reset form
      setClassOffData({
        date: new Date().toISOString().split('T')[0],
        classes: [],
        reason: "",
      });
    } catch (err) {
      showToast("Failed to declare class off.", "error");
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
                ? "bg-green-50/90 border-green-200 text-green-700 dark:bg-green-900/80 dark:border-green-800 dark:text-green-300"
                : "bg-red-50/90 border-red-200 text-red-700 dark:bg-red-900/80 dark:border-red-800 dark:text-red-300"
            }`}
          >
            {toast.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Declare Class Off Modal */}
      <AnimatePresence>
        {showClassOffModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => !classOffLoading && setShowClassOffModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <AlertOctagon className="w-5 h-5 text-red-500" /> Declare Class Off
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Notify your students immediately.</p>
                </div>
                <button 
                  onClick={() => setShowClassOffModal(false)}
                  disabled={classOffLoading}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Date</label>
                  <Input 
                    type="date" 
                    value={classOffData.date}
                    onChange={(e) => setClassOffData({...classOffData, date: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                    error={cancelledDates.includes(classOffData.date) ? "Class already cancelled on this date" : undefined}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Select Classes</label>
                  <div className="grid grid-cols-2 gap-3">
                    {AVAILABLE_CLASSES.map((cls) => (
                      <button
                        key={cls}
                        onClick={() => toggleClassSelection(cls)}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          classOffData.classes.includes(cls)
                            ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800"
                            : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Reason (Optional)</label>
                  <textarea 
                    placeholder="e.g. Unwell today, will reschedule..."
                    value={classOffData.reason}
                    onChange={(e) => setClassOffData({...classOffData, reason: e.target.value})}
                    className="w-full h-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none"
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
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
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Notifying...
                    </div>
                  ) : (
                    "Declare Class Off"
                  )}
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-emerald-600 font-medium tracking-wide text-sm mb-1 uppercase">General Dashboard</p>
          <h1 className="text-4xl font-semibold tracking-tight text-gray-900 mb-2">Good Morning, {username}</h1>
          <p className="text-gray-500">{date}</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button 
            onClick={() => setShowClassOffModal(true)} 
            disabled={cooldownRemaining !== null && cooldownRemaining > 0}
            className="bg-white border-2 border-red-100 text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm rounded-xl py-6 px-6 font-semibold transition-all disabled:opacity-50 disabled:bg-slate-50 disabled:border-slate-200 disabled:text-slate-400"
          >
            {cooldownRemaining !== null && cooldownRemaining > 0 ? (
              <><Clock className="w-5 h-5 mr-2" /> Wait {formatCooldown(cooldownRemaining)}</>
            ) : (
              <><AlertOctagon className="w-5 h-5 mr-2" /> Cancel Class Today</>
            )}
          </Button>
        </motion.div>
      </div>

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
                <h3 className="text-3xl font-semibold tracking-tight text-blue-500">{stats.overallAttendancePercentage}%</h3>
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
                <XAxis dataKey="dayName" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#e5e7eb', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="present" name="Present" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPresent)" />
                <Area type="monotone" dataKey="absent" name="Absent" stroke="#ef4444" strokeWidth={2} fillOpacity={0.1} fill="#ef4444" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              Loading graph data...
            </div>
          )}
        </div>
      </motion.div>

      {/* Student Approvals Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-20px" }}
        transition={{ delay: 0.3 }}
        className="mt-8"
      >
        <StudentApprovalsPanel />
      </motion.div>
    </div>
  );
}
