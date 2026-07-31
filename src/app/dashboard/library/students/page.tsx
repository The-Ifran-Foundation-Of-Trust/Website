"use client";

<<<<<<< HEAD
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, BarChart2, Award, User, Search } from "lucide-react";
import { api } from "@/lib/api";

export default function LibraryStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [peers, setPeers] = useState<Array<{ id: number; name: string; username: string; rank: number; streak: string; hours: number }>>([]);

  useEffect(() => {
    api.getLibraryLeaderboard()
      .then(setPeers)
      .catch((err) => console.error("Failed to load library leaderboard:", err));
  }, []);

  const filtered = peers.filter(p => 
=======
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Award, User, Search, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { BarChart2 } from "lucide-react";

export interface LeaderboardEntry {
  rank: number;
  id: number;
  name: string;
  username: string;
  streak: string;
  hours: number;
}

export default function LibraryStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [myUsername, setMyUsername] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMyUsername(sessionStorage.getItem("username") || "");
    }
    api.getLibraryLeaderboard()
      .then(data => setStudents(data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = students.filter(p => 
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    searchTerm === "" || 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Students Leaderboard</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Library Peers
          </motion.h1>
        </div>
      </div>

      {/* Search and Rank Section */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col gap-4 mb-8"
      >
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search students..." 
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {myUsername && (
          <p className="text-sm font-medium text-gray-600 flex items-center">
            <Award className="w-4 h-4 mr-1.5 text-blue-600" />
            - your current rank: #{students.find(s => s.username === myUsername)?.rank || "?"}
          </p>
        )}
      </motion.div>

      <div className="space-y-4">
        <AnimatePresence>
          {isLoading ? (
            <div className="py-12 flex justify-center items-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              No students found.
            </div>
          ) : filtered.map((peer, i) => (
            <motion.div 
              key={peer.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-2xl border shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow ${
                peer.username === 'rohan_lib' ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-gray-100'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 border font-bold text-lg ${
                  peer.rank === 1 ? 'bg-yellow-100 border-yellow-300 text-yellow-700' : 
                  peer.rank === 2 ? 'bg-gray-100 border-gray-300 text-gray-700' :
                  peer.rank === 3 ? 'bg-amber-100 border-amber-300 text-amber-700' :
                  'bg-white border-gray-200 text-gray-500'
                }`}>
                  #{peer.rank}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {peer.name}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-500 flex items-center mt-1">
                    <User className="w-3.5 h-3.5 mr-1" />
                    @{peer.username}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col md:flex-row md:items-center w-full md:w-auto mt-4 md:mt-0 gap-4 md:gap-6">
                <div className="flex items-center justify-around md:justify-end w-full md:w-auto gap-8">
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Streak</p>
                    <p className="font-bold text-emerald-600">{peer.streak}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Hours</p>
                    <p className="font-bold text-gray-900">{peer.hours}</p>
                  </div>
                </div>
                
                <button className="w-full md:w-auto flex items-center justify-center px-4 py-2 bg-white border border-gray-200 text-blue-600 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-colors font-medium text-sm">
                  <BarChart2 className="w-4 h-4 mr-1.5" />
                  Analytics
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
