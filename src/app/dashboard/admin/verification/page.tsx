"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ShieldCheck, Check, X, Clock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { api, VerificationRequest } from "@/lib/api";

export default function VerificationPage() {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const fetchVerifications = async () => {
    try {
      setIsLoading(true);
      const data = await api.getPendingVerifications();
      setRequests(data);
    } catch (err) {
      console.error("Failed to load verification requests:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      setActionLoadingId(id);
      await api.approveVerification(id);
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("Failed to approve verification:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (id: number) => {
    try {
      setActionLoadingId(id);
      await api.rejectVerification(id);
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("Failed to reject verification:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Student Verification</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Pending Verifications
          </motion.h1>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {requests.map((req, i) => (
              <motion.div 
                key={req.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.95 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 border border-blue-100">
                    <ShieldCheck className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-semibold text-gray-900">{req.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        req.role === "TEACHER" ? "bg-amber-100 text-amber-800 border border-amber-200" : "bg-purple-100 text-purple-800 border border-purple-200"
                      }`}>
                        {req.role}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">@{req.username} ({req.email})</p>
                    <div className="flex items-center mt-2 text-xs text-gray-400">
                      <Clock className="w-3 h-3 mr-1" />
                      Status: {req.status}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 w-full md:w-auto mt-4 md:mt-0">
                  <button 
                    disabled={actionLoadingId === req.id}
                    onClick={() => handleReject(req.id)} 
                    className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-white border border-red-200 text-red-600 rounded-xl hover:bg-red-50 hover:border-red-300 transition-colors font-medium text-sm disabled:opacity-50"
                  >
                    <X className="w-4 h-4 mr-1.5" />
                    Reject
                  </button>
                  <button 
                    disabled={actionLoadingId === req.id}
                    onClick={() => handleApprove(req.id)} 
                    className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium text-sm shadow-sm shadow-emerald-600/20 disabled:opacity-50"
                  >
                    {actionLoadingId === req.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-1.5" />
                        Approve
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {requests.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-12 bg-white rounded-2xl border border-gray-100"
            >
              <ShieldCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
              <p className="text-gray-500 mt-1">There are no pending verification requests.</p>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
