"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ShieldCheck, Check, X, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { api, VerificationRequest } from "@/lib/api";

export default function VerificationPage() {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"ALL" | "TEACHER" | "STUDENT" | "LIBRARY_STUDENT">("ALL");
  const [approvingReq, setApprovingReq] = useState<VerificationRequest | null>(null);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedTeacherClasses, setSelectedTeacherClasses] = useState<string[]>([]);

  useEffect(() => {
    api.getPendingVerifications()
      .then(setRequests)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handleApprove = async () => {
    if (!approvingReq) return;
    if (approvingReq.role === "TEACHER" && selectedTeacherClasses.length === 0) {
      alert("Please select at least one class to assign");
      return;
    }
    if (approvingReq.role === "STUDENT" && !selectedClass) {
      alert("Please select a class first");
      return;
    }
    try {
      const assigned = approvingReq.role === "TEACHER" ? selectedTeacherClasses : selectedClass;
      await api.approveVerification(approvingReq.id, assigned);
      setRequests(prev => prev.filter(r => r.id !== approvingReq.id));
      setApprovingReq(null);
      setSelectedClass("");
      setSelectedTeacherClasses([]);
    } catch (e) {
      console.error(e);
      alert("Failed to approve");
    }
  };

  const openApproveModal = (req: VerificationRequest) => {
    setApprovingReq(req);
    setSelectedClass(req.requestedClass || "Class VI");
    setSelectedTeacherClasses(req.requestedClass ? [req.requestedClass] : ["Class VI"]);
  };

  const filteredRequests = requests.filter(req => activeTab === "ALL" || req.role === activeTab);

  const handleReject = async (id: number) => {
    try {
      await api.rejectVerification(id);
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (e) {
      console.error(e);
      alert("Failed to reject");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-xs font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
            <span>Dashboard</span>
            <ChevronRight className="w-3.5 h-3.5 mx-1" />
            <span className="text-gray-500 dark:text-slate-400 font-medium">Applications</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight"
          >
            Pending Applications
          </motion.h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
            Review and grant role credentials for verified students, faculty, and library staff.
          </p>
        </div>
      </div>

      <div className="flex space-x-2 border-b border-gray-200 dark:border-slate-800 mb-6 pb-px overflow-x-auto">
        <button 
          onClick={() => setActiveTab("ALL")}
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${activeTab === "ALL" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold" : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"}`}
        >
          All Requests ({requests.length})
        </button>
        <button 
          onClick={() => setActiveTab("TEACHER")}
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${activeTab === "TEACHER" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold" : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"}`}
        >
          Teachers
        </button>
        <button 
          onClick={() => setActiveTab("STUDENT")}
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${activeTab === "STUDENT" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold" : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"}`}
        >
          Students
        </button>
        <button 
          onClick={() => setActiveTab("LIBRARY_STUDENT")}
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${activeTab === "LIBRARY_STUDENT" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold" : "border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"}`}
        >
          Library Students
        </button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="py-12 flex justify-center"><p className="text-gray-500 dark:text-slate-400 text-sm">Loading verifications...</p></div>
        ) : (
          <AnimatePresence>
            {filteredRequests.map((req, i) => (
              <motion.div 
                key={req.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.98 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white dark:bg-[#0b1120] rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md hover:border-emerald-500/20 dark:hover:border-emerald-500/20 transition-all"
              >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center flex-shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">{req.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      req.role === "TEACHER" ? "bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/50" 
                      : req.role === "STUDENT" ? "bg-blue-100 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50"
                      : "bg-purple-100 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/50"
                    }`}>
                      {req.role === "TEACHER" ? "Teacher" : req.role === "STUDENT" ? "Academic Student" : req.role === "LIBRARY_STUDENT" ? "Library Student" : "Library Staff"}
                    </span>
                    {req.requestedClass && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                        {req.requestedClass}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">@{req.username} | {req.email}</p>
                  <div className="flex items-center mt-2 text-xs text-gray-400 dark:text-slate-500">
                    <Clock className="w-3.5 h-3.5 mr-1 text-amber-500" />
                    Pending Verification
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 w-full md:w-auto mt-4 md:mt-0">
                <button onClick={() => handleReject(req.id)} className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-white dark:bg-[#0b1120] border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-300 dark:hover:border-red-800 transition-colors font-medium text-sm">
                  <X className="w-4 h-4 mr-1.5" />
                  Reject
                </button>
                <button onClick={() => openApproveModal(req)} className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 active:bg-emerald-800 transition-colors font-medium text-sm shadow-sm shadow-emerald-600/20">
                  <Check className="w-4 h-4 mr-1.5" />
                  Approve
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        )}

        {filteredRequests.length === 0 && !isLoading && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-12 bg-white dark:bg-[#0b1120] rounded-2xl border border-gray-100 dark:border-slate-800/80 shadow-sm"
          >
            <ShieldCheck className="w-12 h-12 text-gray-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">All caught up!</h3>
            <p className="text-gray-500 dark:text-slate-400 mt-1 text-sm">There are no pending verification requests in this category.</p>
          </motion.div>
        )}
      </div>

      {/* Approve Modal */}
      <AnimatePresence>
        {approvingReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#0b1120] rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Approve {approvingReq.role === "TEACHER" ? "Teacher" : approvingReq.role === "STUDENT" ? "Student" : "Staff"}</h3>
                <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">You are approving <strong>{approvingReq.name}</strong>.</p>
                
                {approvingReq.role === "TEACHER" && (
                  <div className="space-y-3 mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200">Assign Classes <span className="text-red-500">*</span></label>
                    <p className="text-xs text-gray-500 dark:text-slate-400">Select one or more classes to assign:</p>
                    <div className="space-y-2">
                      {["Class VI", "Class IX", "Class XI"].map((cls) => {
                        const isChecked = selectedTeacherClasses.includes(cls);
                        return (
                          <label
                            key={cls}
                            className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                              isChecked
                                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300"
                                : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800/60 text-gray-700 dark:text-slate-300"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedTeacherClasses((prev) => [...prev, cls]);
                                } else {
                                  setSelectedTeacherClasses((prev) => prev.filter((c) => c !== cls));
                                }
                              }}
                              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 dark:border-slate-700"
                            />
                            <span className="text-sm font-medium">{cls}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {approvingReq.role === "STUDENT" && (
                  <div className="space-y-2 mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200">Assign Class <span className="text-red-500">*</span></label>
                    <select 
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="block w-full pl-3 pr-10 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-[#050505] text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      <option value="" disabled>Select Class...</option>
                      <option value="Class VI">Class VI</option>
                      <option value="Class IX">Class IX</option>
                      <option value="Class XI">Class XI</option>
                    </select>
                  </div>
                )}
                
                <div className="flex space-x-3">
                  <button onClick={() => setApprovingReq(null)} className="flex-1 py-2.5 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 rounded-xl hover:bg-emerald-50/60 dark:hover:bg-slate-800/80 hover:text-emerald-800 dark:hover:text-emerald-400 font-medium transition-colors">Cancel</button>
                  <button 
                    onClick={handleApprove} 
                    disabled={
                      (approvingReq.role === "TEACHER" && selectedTeacherClasses.length === 0) ||
                      (approvingReq.role === "STUDENT" && !selectedClass)
                    }
                    className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
                  >
                    Confirm & Approve
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
