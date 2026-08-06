"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, Application } from "@/lib/api";
import { Check, X, UserPlus, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function StudentApprovalsPanel() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const data = await api.getApplications();
      setApplications(data || []);
    } catch (err: any) {
      setError("Failed to load pending applications.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (appId: number) => {
    try {
      setActionLoading(appId);
      // Hardcoding class for now, in reality the teacher might select from their assigned classes
      await api.approveApplication(appId, { class: "Class VI" });
      setApplications(prev => prev.filter(app => app.id !== appId));
    } catch (err) {
      alert("Failed to approve student.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (appId: number) => {
    try {
      setActionLoading(appId);
      await api.rejectApplication(appId);
      setApplications(prev => prev.filter(app => app.id !== appId));
    } catch (err) {
      alert("Failed to reject student.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <UserPlus className="w-6 h-6 text-indigo-500" /> Pending Student Approvals
          </h2>
          <p className="text-slate-500 text-sm mt-1">Review and approve new students assigned to your classes.</p>
        </div>
        <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl font-semibold text-sm">
          {applications.length} Pending
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
          <p className="text-slate-500 text-sm font-medium">Loading pending applications...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 text-red-500 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-100 dark:border-red-900/50">
          <AlertCircle className="w-8 h-8 mb-3" />
          <p className="text-sm font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={fetchApplications}>Try Again</Button>
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <Check className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">You're all caught up!</h3>
          <p className="text-slate-500 text-sm max-w-sm">There are no pending student registrations for your classes right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {applications.map((app) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 rounded-2xl shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase rounded-lg">
                      New Request
                    </span>
                    <span className="text-xs font-medium text-slate-400">{app.date}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">@{app.username}</h3>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                    {app.description || "Student requested to join."}
                  </p>
                </div>
                
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <Button 
                    variant="outline" 
                    className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-900/30"
                    onClick={() => handleReject(app.id)}
                    disabled={actionLoading === app.id}
                  >
                    {actionLoading === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><X className="w-4 h-4 mr-1" /> Reject</>}
                  </Button>
                  <Button 
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                    onClick={() => handleApprove(app.id)}
                    disabled={actionLoading === app.id}
                  >
                    {actionLoading === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4 mr-1" /> Accept</>}
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
