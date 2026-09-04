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
      <div className="glass-card rounded-3xl overflow-hidden shadow-glass-sm bg-white/60">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Student Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Username</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Email</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Requested Class</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
                      <p>No pending applications for your assigned classes.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{app.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">@{app.username}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {app.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                        {app.requestedClass || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleAccept(app.id)}
                        disabled={actionLoading === app.id}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-700 rounded-lg transition-colors font-medium disabled:opacity-50"
                      >
                        <Check className="w-4 h-4 mr-1.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(app.id)}
                        disabled={actionLoading === app.id}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 hover:text-rose-700 rounded-lg transition-colors font-medium disabled:opacity-50"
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
        <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50 flex-1">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 flex flex-col items-center">
              <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
              <p>No pending applications for your assigned classes.</p>
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-1">{app.name}</h3>
                    <p className="text-xs text-gray-500 mb-2">@{app.username}</p>
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100">
                      {app.requestedClass || "N/A"}
                    </span>
                  </div>
                </div>

                <div className="mb-4 text-xs text-gray-600 bg-gray-50/80 p-3 rounded-xl border border-gray-100/50">
                  {app.email}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleReject(app.id)}
                    disabled={actionLoading === app.id}
                    className="flex-1 py-2.5 rounded-xl flex items-center justify-center font-medium transition-all bg-rose-50 text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <X className="w-4 h-4 mr-2" strokeWidth={3} />
                    Reject
                  </button>
                  <button
                    onClick={() => handleAccept(app.id)}
                    disabled={actionLoading === app.id}
                    className="flex-1 py-2.5 rounded-xl flex items-center justify-center font-medium transition-all bg-emerald-500 text-white shadow-md shadow-emerald-200 hover:bg-emerald-600 disabled:opacity-50"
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
