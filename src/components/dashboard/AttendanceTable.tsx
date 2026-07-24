"use client";

import { useState, useEffect } from "react";
import { Check, X, ChevronDown, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api, Student } from "@/lib/api";

export function AttendanceTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("Class VI");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [attendance, setAttendance] = useState<Record<number, "present" | "absent" | null>>({});
  
  // Track independent class cooldowns
  const [savedClasses, setSavedClasses] = useState<Record<string, boolean>>({});
  
  // Countdown string
  const [countdown, setCountdown] = useState("");

  const isSaved = savedClasses[selectedClass] || false;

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

  // Calculate IST countdown to midnight
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      // UTC time
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      // IST is UTC + 5:30
      const istNow = new Date(utc + (3600000 * 5.5));
      
      const istMidnight = new Date(istNow);
      istMidnight.setHours(24, 0, 0, 0); // Next midnight
      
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

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="relative w-full sm:w-64">
          <button
            type="button"
            className="w-full bg-white border border-gray-200 rounded-xl shadow-sm pl-4 pr-10 py-3 text-left cursor-default focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span className="block truncate">{selectedClass}</span>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </span>
          </button>

          {isDropdownOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-xl py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
              {["Class VI", "Class IX"].map((c) => (
                <div
                  key={c}
                  className="cursor-default select-none relative py-3 pl-4 pr-9 hover:bg-emerald-50 hover:text-emerald-900 transition-colors"
                  onClick={() => {
                    setSelectedClass(c);
                    setIsDropdownOpen(false);
                  }}
                >
                  <span className="block truncate font-medium">{c}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {isSaved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700"
          >
            <Clock className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">Next attendance available in {countdown}</span>
          </motion.div>
        )}
      </div>

      {/* Table Area */}
      <div className="flex-1 bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden flex flex-col relative">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto flex-1">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/80">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-24">Roll No</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Name</th>
                <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider w-48">Attendance</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Remarks</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading students for {selectedClass}...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-gray-500">
                    No students found in {selectedClass}.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.rollNo}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{student.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-3">
                        <button
                          onClick={() => markAttendance(student.id, "present")}
                          disabled={isSaved}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            attendance[student.id] === "present"
                              ? "bg-emerald-500 text-white shadow-md shadow-emerald-200"
                              : "bg-gray-100 text-gray-400 hover:bg-emerald-100 hover:text-emerald-600"
                          } ${isSaved ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <Check className="w-5 h-5" strokeWidth={3} />
                        </button>
                        <button
                          onClick={() => markAttendance(student.id, "absent")}
                          disabled={isSaved}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            attendance[student.id] === "absent"
                              ? "bg-rose-500 text-white shadow-md shadow-rose-200"
                              : "bg-gray-100 text-gray-400 hover:bg-rose-100 hover:text-rose-600"
                          } ${isSaved ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <X className="w-5 h-5" strokeWidth={3} />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="text"
                        disabled={isSaved}
                        placeholder={isSaved ? "" : "Add remarks..."}
                        className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-emerald-500 focus:outline-none py-1 text-sm text-gray-700 transition-colors disabled:opacity-50"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50 flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
              Loading students...
            </div>
          ) : students.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500">
              No students found in {selectedClass}.
            </div>
          ) : (
            students.map((student) => (
              <div key={student.id} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0">
                    {student.rollNo}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 truncate text-base">{student.name}</p>
                    <input
                      type="text"
                      disabled={isSaved}
                      placeholder={isSaved ? "No remarks" : "Add remarks..."}
                      className="w-full bg-transparent border-none text-xs text-gray-500 focus:ring-0 p-0 placeholder-gray-400 disabled:opacity-50 mt-0.5"
                    />
                  </div>
                </div>
                
                <div className="flex justify-between gap-3 pt-3 border-t border-gray-50">
                  <button
                    onClick={() => markAttendance(student.id, "present")}
                    disabled={isSaved}
                    className={`flex-1 py-2.5 rounded-xl flex items-center justify-center font-medium transition-all ${
                      attendance[student.id] === "present"
                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-200"
                        : "bg-gray-50 text-gray-500 hover:bg-emerald-50 hover:text-emerald-600"
                    } ${isSaved ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <Check className="w-4 h-4 mr-2" strokeWidth={3} />
                    Present
                  </button>
                  <button
                    onClick={() => markAttendance(student.id, "absent")}
                    disabled={isSaved}
                    className={`flex-1 py-2.5 rounded-xl flex items-center justify-center font-medium transition-all ${
                      attendance[student.id] === "absent"
                        ? "bg-rose-500 text-white shadow-md shadow-rose-200"
                        : "bg-gray-50 text-gray-500 hover:bg-rose-50 hover:text-rose-600"
                    } ${isSaved ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <X className="w-4 h-4 mr-2" strokeWidth={3} />
                    Absent
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Success Overlay for current class */}
        <AnimatePresence>
          {isSaved && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="bg-white p-8 rounded-3xl shadow-xl flex flex-col items-center max-w-sm w-full text-center"
              >
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Attendance Saved Successfully</h3>
                <p className="text-gray-500 text-sm mb-6">Records for {selectedClass} have been updated.</p>
                
                <div className="w-full bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Cooldown Timer</p>
                  <p className="text-lg font-mono font-medium text-gray-900">{countdown}</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Action */}
      {!isSaved && (
        <div className="flex justify-end pt-4">
          <button
            onClick={handleSave}
            className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-base font-semibold rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-all active:scale-95"
          >
            <CheckCircle2 className="w-5 h-5 mr-2" />
            Save Changes
          </button>
        </div>
      )}
    </div>
  );
}
