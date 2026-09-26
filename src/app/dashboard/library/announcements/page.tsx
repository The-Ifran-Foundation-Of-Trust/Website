"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Megaphone, Clock, Loader2, Search, Bell } from "lucide-react";
import { api, Announcement } from "@/lib/api";

export default function LibraryAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const data = await api.getAnnouncements("LIBRARY");
        setAnnouncements(data || []);
      } catch (err) {
        console.error("Failed to fetch library announcements:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  const filteredAnnouncements = announcements.filter(
    (ann) =>
      ann.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ann.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200/50 dark:border-purple-900/50 flex items-center justify-center">
              <Megaphone className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Library Notices & Bulletins</h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
            Official announcements, schedule updates, and library lounge guidelines.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
        <input
          type="text"
          placeholder="Search announcements..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#050505] border border-gray-200 dark:border-slate-800 rounded-2xl text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 shadow-sm transition-all"
        />
      </div>

      {/* Announcements List */}
      {isLoading ? (
        <div className="py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 dark:text-purple-400" />
        </div>
      ) : filteredAnnouncements.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#0b1120] rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 dark:text-purple-400 flex items-center justify-center mx-auto border border-purple-100 dark:border-purple-900/40">
            <Bell className="w-7 h-7" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-base">No Announcements Found</h3>
          <p className="text-xs text-gray-400 dark:text-slate-500 max-w-sm mx-auto">
            There are currently no active announcements for the library reading lounge.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAnnouncements.map((ann, idx) => (
            <motion.div
              key={ann.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-6 bg-white dark:bg-[#0b1120] rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm space-y-3 hover:border-purple-200 dark:hover:border-purple-900/50 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">{ann.title}</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border border-purple-200/50 dark:border-purple-900/50 uppercase tracking-wider">
                    {ann.targetAudience || "Library Bulletin"}
                  </span>
                </div>
                <div className="flex items-center text-xs text-gray-400 dark:text-slate-500">
                  <Clock className="w-3.5 h-3.5 mr-1 text-gray-400 dark:text-slate-500" />
                  {new Date(ann.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{ann.content}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
