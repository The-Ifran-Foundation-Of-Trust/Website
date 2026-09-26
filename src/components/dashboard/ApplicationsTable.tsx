"use client";

import { useState, useEffect } from "react";
import { Check, X, Loader2, AlertCircle } from "lucide-react";
import { api, VerificationRequest } from "@/lib/api";

export function ApplicationsTable() {
  const [applications, setApplications] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const data = await api.getTeacherVerifications();
        setApplications(data || []);
      } catch (err) {
        console.error("Failed to load teacher verifications", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchApps();
  }, []);

  const handleAccept = async (appId: number) => {
    setActionLoading(appId);
    try {
      await api.acceptTeacherVerification(appId);
      setApplications((prev) => prev.filter((app) => app.id !== appId));
    } catch (err: any) {
      alert(err.message || "Failed to accept application.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (appId: number) => {
    if (confirm("Are you sure you want to reject this application?")) {
      setActionLoading(appId);
      try {
        await api.rejectTeacherVerification(appId);
        setApplications((prev) => prev.filter((app) => app.id !== appId));
      } catch (err: any) {
        alert(err.message || "Failed to reject application.");
      } finally {
        setActionLoading(null);
      }
    }
  };

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      <div className="bg-white dark:bg-[#0b1120] rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/40">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Student Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Username</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Requested Class</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-[#0b1120] divide-y divide-gray-50 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500 dark:text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500 dark:text-slate-400">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-8 h-8 text-gray-400 dark:text-slate-600 mb-2" />
                      <p>No pending applications for your assigned classes.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">{app.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-slate-400">@{app.username}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">
                      {app.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50">
                        {app.requestedClass || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleAccept(app.id)}
                        disabled={actionLoading === app.id}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg transition-colors font-medium disabled:opacity-50"
                      >
                        <Check className="w-4 h-4 mr-1.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(app.id)}
                        disabled={actionLoading === app.id}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-lg transition-colors font-medium disabled:opacity-50"
                      >
                        <X className="w-4 h-4 mr-1.5" />
                        Reject
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50 dark:bg-slate-900/40 flex-1">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-slate-400 flex flex-col items-center">
              <AlertCircle className="w-8 h-8 text-gray-400 dark:text-slate-600 mb-2" />
              <p>No pending applications for your assigned classes.</p>
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">{app.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mb-2">@{app.username}</p>
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium border border-blue-100 dark:border-blue-900/50">
                      {app.requestedClass || "N/A"}
                    </span>
                  </div>
                </div>

                <div className="mb-4 text-xs text-gray-600 dark:text-slate-400 bg-gray-50/80 dark:bg-slate-800/50 p-3 rounded-xl border border-gray-100/50 dark:border-slate-700/50">
                  {app.email}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleReject(app.id)}
                    disabled={actionLoading === app.id}
                    className="flex-1 py-2.5 rounded-xl flex items-center justify-center font-medium transition-all bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 disabled:opacity-50"
                  >
                    <X className="w-4 h-4 mr-2" strokeWidth={3} />
                    Reject
                  </button>
                  <button
                    onClick={() => handleAccept(app.id)}
                    disabled={actionLoading === app.id}
                    className="flex-1 py-2.5 rounded-xl flex items-center justify-center font-medium transition-all bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4 mr-2" strokeWidth={3} />
                    Accept
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
