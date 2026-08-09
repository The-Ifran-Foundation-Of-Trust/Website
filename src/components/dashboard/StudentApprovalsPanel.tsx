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

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (app: Application) => {
    try {
      setActionLoading(app.id);
      const assignedClass = app.class || "Class VI";
      await api.approveApplication(app.id, { class: assignedClass });
      setApplications(prev => prev.filter(item => item.id !== app.id));
    } catch (err: any) {
      setError(err.message || "Failed to approve student.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (appId: number) => {
    try {
      setActionLoading(appId);
      await api.rejectApplication(appId);
      setApplications(prev => prev.filter(app => app.id !== appId));
    } catch (err: any) {
      setError(err.message || "Failed to reject student.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <UserPlus className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            Pending Student Approvals
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review and approve registration requests for your classes.
          </p>
        </div>
        <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs font-semibold rounded-full border border-indigo-100 dark:border-indigo-900">
          {applications.length} Pending
        </span>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-2xl flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
          <p className="text-slate-400 dark:text-slate-500 font-medium text-sm">
            No pending enrollment applications at this time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {applications.map((app) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {app.username}
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full font-medium">
                      {app.class || "Class VI"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    Applied on: {app.date || "Today"}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                    onClick={() => handleApprove(app)}
                    disabled={actionLoading === app.id}
                  >
                    {actionLoading === app.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-1.5" />
                        Approve
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950"
                    onClick={() => handleReject(app.id)}
                    disabled={actionLoading === app.id}
                  >
                    {actionLoading === app.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <X className="w-4 h-4 mr-1.5" />
                        Reject
                      </>
                    )}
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
