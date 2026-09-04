"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Award, User, Search, Loader2, BarChart2, Trophy, Flame, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { LibraryMemberAnalyticsModal } from "@/components/dashboard/LibraryMemberAnalyticsModal";

export interface LeaderboardEntry {
  rank: number;
  id: number;
  name: string;
  username: string;
  rollNo?: string;
  streak: string;
  hours: number;
}

export default function LibraryStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [myUsername, setMyUsername] = useState(() =>
    typeof window !== "undefined" ? sessionStorage.getItem("username") || "" : ""
  );

  // Analytics Modal State
  const [selectedStudent, setSelectedStudent] = useState<{ id: number; name: string } | null>(null);

  useEffect(() => {
    api
      .getLibraryLeaderboard()
      .then((data) => setStudents(data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = students.filter(
    (p) =>
      searchTerm === "" ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.rollNo && p.rollNo.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const myEntry = students.find((s) => s.username === myUsername);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Leaderboard</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-gray-900 tracking-tight"
          >
            Library Study Leaderboard
          </motion.h1>
          <p className="text-xs text-gray-500">
            Strictly ranked by 7-day continuous streak, with total study hours as tie-breaker.
          </p>
        </div>

        {myEntry && (
          <div className="flex items-center gap-3 px-4 py-2 bg-amber-50 border border-amber-200 rounded-2xl text-xs font-bold text-amber-900">
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>Your Current Rank: #{myEntry.rank}</span>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col gap-4"
      >
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, username, or LIB ID..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all shadow-sm bg-white text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Leaderboard Table / Cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {isLoading ? (
            <div className="py-20 flex flex-col justify-center items-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              <p className="text-xs text-gray-400">Loading student rankings...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-gray-100 shadow-sm text-gray-400 text-sm">
              No library members found matching your search.
            </div>
          ) : (
            filtered.map((peer, i) => (
              <motion.div
                key={peer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.04 }}
                className={`rounded-3xl border shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-purple-200 transition-all ${
                  peer.username === myUsername
                    ? "bg-purple-50/40 border-purple-200 shadow-purple-500/5"
                    : "bg-white border-gray-100"
                }`}
              >
                <div className="flex items-center space-x-4">
                  {/* Rank Badge */}
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border font-extrabold text-base shadow-sm ${
                      peer.rank === 1
                        ? "bg-amber-100 border-amber-300 text-amber-800"
                        : peer.rank === 2
                        ? "bg-slate-100 border-slate-300 text-slate-700"
                        : peer.rank === 3
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-gray-50 border-gray-200 text-gray-500 font-semibold"
                    }`}
                  >
                    #{peer.rank}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-gray-900">{peer.name}</h3>
                      {peer.rollNo && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">
                          {peer.rollNo}
                        </span>
                      )}
                      {peer.username === myUsername && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 flex items-center mt-0.5">
                      <User className="w-3 h-3 mr-1 text-gray-400" />
                      @{peer.username}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-4 md:gap-8">
                  <div className="flex items-center gap-6">
                    <div className="text-left sm:text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mb-0.5 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-500" /> Streak
                      </p>
                      <p className="font-bold text-emerald-600 text-sm">{peer.streak}</p>
                    </div>

                    <div className="text-left sm:text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mb-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-blue-500" /> Hours
                      </p>
                      <p className="font-bold text-gray-900 text-sm">{peer.hours} hrs</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedStudent({ id: peer.id, name: peer.name })}
                    className="flex items-center justify-center px-4 py-2 bg-white border border-gray-200 text-purple-700 hover:bg-purple-50 hover:border-purple-200 rounded-xl transition-colors font-bold text-xs shadow-sm"
                  >
                    <BarChart2 className="w-3.5 h-3.5 mr-1.5 text-purple-600" />
                    Analytics
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Analytics Modal Dialog */}
      <LibraryMemberAnalyticsModal
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        studentId={selectedStudent?.id ?? null}
        studentName={selectedStudent?.name}
      />
    </div>
  );
}
