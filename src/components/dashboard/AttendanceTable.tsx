"use client";

import { useState, useEffect, KeyboardEvent, useRef } from "react";
import { Check, X, ChevronDown, CheckCircle2, Clock, Loader2, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api, Student } from "@/lib/api";

const CLASSES = ["Class VI", "Class IX", "Class XI"];

export function AttendanceTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [availableClasses, setAvailableClasses] = useState<string[]>(CLASSES);
  const [selectedClass, setSelectedClass] = useState("Class VI");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [attendance, setAttendance] = useState<Record<number, "present" | "absent" | null>>({});
  const [csvTimeframe, setCsvTimeframe] = useState<"month" | "week">("month");
  const [isExporting, setIsExporting] = useState(false);
  
  // Pure React component state for class cooldowns (Zero-Trust API boundary compliance)
  const [savedClasses, setSavedClasses] = useState<Record<string, boolean>>({});
  const [countdown, setCountdown] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isSaved = savedClasses[selectedClass] || false;

  useEffect(() => {
    const fetchTeacherClasses = async () => {
      try {
        const profile = await api.getTeacherProfile();
        if (profile?.assignedClasses && profile.assignedClasses.length > 0) {
          setAvailableClasses(profile.assignedClasses);
          setSelectedClass(profile.assignedClasses[0]);
        }
      } catch (err) {
        console.error("Failed to load teacher assigned classes", err);
      }
    };
    fetchTeacherClasses();
  }, []);

  useEffect(() => {
    const fetchClassStudents = async () => {
      setIsLoading(true);
      try {
        const data = await api.getStudentsByClass(selectedClass);
        setStudents(data);
      } catch (err) {
        console.error("Failed to load students", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchClassStudents();
  }, [selectedClass]);

  const markAttendance = (studentId: number, status: "present" | "absent") => {
    if (isSaved) return; // Prevent edits after saving
    setAttendance((prev) => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSave = async () => {
    try {
      await api.saveAttendance(selectedClass, attendance as any);
      setSavedClasses((prev) => ({
        ...prev,
        [selectedClass]: true
      }));
    } catch (err) {
      console.error("Failed to save attendance", err);
    }
  };

  const handleExportCsv = async () => {
    if (students.length === 0) return;
    setIsExporting(true);
    try {
      await api.downloadClassAttendanceCsv(selectedClass, csvTimeframe);
    } catch (err) {
      console.error("Failed to export class attendance CSV", err);
    } finally {
      setTimeout(() => setIsExporting(false), 2000);
    }
  };

  // Calculate IST countdown to midnight
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      const istNow = new Date(utc + (3600000 * 5.5));
      
      const istMidnight = new Date(istNow);
      istMidnight.setHours(24, 0, 0, 0);
      
      const diff = istMidnight.getTime() - istNow.getTime();
      
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setCountdown(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const handleDropdownKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsDropdownOpen((prev) => !prev);
    } else if (e.key === "Escape") {
      setIsDropdownOpen(false);
      buttonRef.current?.focus();
    }
  };

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="relative w-full sm:w-64">
          <button
            ref={buttonRef}
            type="button"
            role="combobox"
            aria-controls="class-options-listbox"
            aria-expanded={isDropdownOpen}
            aria-haspopup="listbox"
            aria-label="Select Class"
            className="w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-sm pl-4 pr-10 py-3 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-gray-900 dark:text-white"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            onKeyDown={handleDropdownKeyDown}
          >
            <span className="block truncate">{selectedClass}</span>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </span>
          </button>

          {isDropdownOpen && (
            <div
              id="class-options-listbox"
              role="listbox"
              aria-label="Class Options"
              className="absolute z-10 mt-1 w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-lg max-h-60 rounded-xl py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm"
            >
              {availableClasses.map((c) => (
                <div
                  key={c}
                  role="option"
                  aria-selected={selectedClass === c}
                  className={`cursor-pointer select-none relative py-3 pl-4 pr-9 transition-colors ${
                    selectedClass === c
                      ? "bg-emerald-50 text-emerald-900 font-semibold dark:bg-emerald-900/30 dark:text-emerald-300"
                      : "text-gray-700 dark:text-gray-200 hover:bg-emerald-50 hover:text-emerald-900 dark:hover:bg-slate-800"
                  }`}
                  onClick={() => {
                    setSelectedClass(c);
                    setIsDropdownOpen(false);
                    buttonRef.current?.focus();
                  }}
                >
                  <span className="block truncate">{c}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions & Status / Countdown */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Export CSV */}
          <div className="flex items-center bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-1 shadow-sm">
            <select
              value={csvTimeframe}
              onChange={(e) => setCsvTimeframe(e.target.value as "month" | "week")}
              className="px-2 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-transparent outline-none cursor-pointer border-r border-gray-200 dark:border-slate-800 mr-1"
            >
              <option value="month">Current Month</option>
              <option value="week">Current Week</option>
            </select>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={students.length === 0}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors disabled:opacity-50"
              title="Export Class Attendance CSV"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              {isExporting ? "Exported!" : "Export CSV"}
            </button>
          </div>

          {isSaved ? (
            <div className="flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-4 py-2 rounded-xl text-sm font-medium border border-emerald-100 dark:border-emerald-900/50">
              <CheckCircle2 className="w-4 h-4" />
              <span>Attendance Saved</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-4 py-2 rounded-xl text-sm font-medium border border-amber-100 dark:border-amber-900/50">
              <Clock className="w-4 h-4 animate-pulse" />
              <span>Resets in: {countdown}</span>
            </div>
          )}
        </div>
      </div>

      {/* Roster Table */}
      <div className="flex-1 bg-white dark:bg-[#0b1120] border border-gray-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : students.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-12 text-gray-500 dark:text-slate-400">
            No active students enrolled in {selectedClass}.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-800 text-xs font-semibold text-gray-400 dark:text-slate-400 uppercase tracking-wider bg-gray-50/50 dark:bg-slate-800/40">
                    <th className="py-4 px-6">Roll No</th>
                    <th className="py-4 px-6">Student Name</th>
                    <th className="py-4 px-6 text-center">Status Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm font-medium text-gray-700 dark:text-gray-200">
                  {students.map((student, idx) => {
                    const currentStatus = attendance[student.id];
                    return (
                      <tr key={student.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-6 font-mono text-gray-400 dark:text-slate-500">{student.rollNo || student.rollNumber || `#${idx + 1}`}</td>
                        <td className="py-4 px-6 font-semibold text-gray-900 dark:text-white">{student.name}</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-center space-x-3">
                            <button
                              type="button"
                              disabled={isSaved}
                              onClick={() => markAttendance(student.id, "present")}
                              className={`px-4 py-2 rounded-xl flex items-center space-x-1.5 transition-all text-xs font-semibold ${
                                currentStatus === "present"
                                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                                  : "bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Present</span>
                            </button>

                            <button
                              type="button"
                              disabled={isSaved}
                              onClick={() => markAttendance(student.id, "absent")}
                              className={`px-4 py-2 rounded-xl flex items-center space-x-1.5 transition-all text-xs font-semibold ${
                                currentStatus === "absent"
                                  ? "bg-red-600 text-white shadow-md shadow-red-600/20"
                                  : "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                              }`}
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Absent</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Touch-Friendly Card List */}
            <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800/80">
              {students.map((student, idx) => {
                const currentStatus = attendance[student.id];
                return (
                  <div key={student.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          {student.rollNo || student.rollNumber || `#${idx + 1}`}
                        </span>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.name}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={isSaved}
                        onClick={() => markAttendance(student.id, "present")}
                        className={`py-2.5 px-3 rounded-xl flex items-center justify-center space-x-1.5 transition-all text-xs font-semibold ${
                          currentStatus === "present"
                            ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                            : "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-300"
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>Present</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSaved}
                        onClick={() => markAttendance(student.id, "absent")}
                        className={`py-2.5 px-3 rounded-xl flex items-center justify-center space-x-1.5 transition-all text-xs font-semibold ${
                          currentStatus === "absent"
                            ? "bg-red-600 text-white shadow-md shadow-red-600/20"
                            : "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-300"
                        }`}
                      >
                        <X className="w-4 h-4" />
                        <span>Absent</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Footer Action */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-800 flex justify-end bg-gray-50/50 dark:bg-slate-800/30">
          <button
            type="button"
            disabled={isSaved || students.length === 0}
            onClick={handleSave}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold text-sm shadow-md shadow-emerald-600/20 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 transition-all text-center"
          >
            Save Attendance
          </button>
        </div>
      </div>
    </div>
  );
}
