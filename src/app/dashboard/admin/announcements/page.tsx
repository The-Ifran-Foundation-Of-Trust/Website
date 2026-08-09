"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Megaphone, AlertCircle, Loader2, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expiryHours, setExpiryHours] = useState<number>(24);
  const [isLoading, setIsLoading] = useState(false);
  const [activeAnnouncements, setActiveAnnouncements] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const data = await api.getAnnouncements();
      setActiveAnnouncements(data || []);
    } catch (err) {
      console.error("Failed to fetch announcements:", err);
    }
  };

  const handlePublish = async () => {
    if (!title || !content) {
      setFeedback({ type: "error", message: "Title and content are required." });
      return;
    }
    setIsLoading(true);
    setFeedback(null);
    try {
      await api.createAnnouncement(title, content, expiryHours);
      setFeedback({ type: "success", message: "Announcement published successfully!" });
      setTitle("");
      setContent("");
      fetchAnnouncements();
    } catch (err: any) {
      console.error(err);
      setFeedback({ type: "error", message: err.message || "Failed to publish announcement." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteAnnouncement(id);
      setFeedback({ type: "success", message: "Announcement deleted successfully!" });
      fetchAnnouncements();
    } catch (err: any) {
      console.error(err);
      setFeedback({ type: "error", message: err.message || "Failed to delete announcement." });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900 dark:text-white">Announcements</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 dark:text-white tracking-tight"
          >
            Global Announcement Broadcast
          </motion.h1>
        </div>
      </div>

      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
              : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 dark:text-red-400" />
          )}
          <span>{feedback.message}</span>
        </motion.div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-4 flex items-start space-x-3"
      >
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
        <div>
          <h4 className="text-sm font-medium text-amber-900 dark:text-amber-200">Broadcast Guidelines</h4>
          <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
            Active announcements are broadcasted immediately across all student, teacher, and library staff dashboards. Expired broadcasts are automatically purged.
          </p>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-gray-50 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50 flex items-center space-x-2">
          <Megaphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create Announcement</h3>
        </div>
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Announcement Title</label>
            <input 
              type="text" 
              placeholder="e.g. Center closed tomorrow due to heavy rain"
              className="w-full px-4 py-2 border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Announcement Message</label>
            <textarea 
              rows={4}
              placeholder="Provide more details here..."
              className="w-full px-4 py-2 border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Expiry Duration</label>
            <select
              className="w-full px-4 py-2 border border-gray-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
              value={expiryHours}
              onChange={(e) => setExpiryHours(Number(e.target.value))}
              disabled={isLoading}
            >
              <option value={1}>1 Hour</option>
              <option value={12}>12 Hours</option>
              <option value={24}>24 Hours (1 Day)</option>
              <option value={72}>72 Hours (3 Days)</option>
              <option value={168}>168 Hours (1 Week)</option>
            </select>
          </div>
        </div>
        <div className="p-6 border-t border-gray-50 dark:border-slate-800 bg-gray-50/30 dark:bg-slate-800/30 flex justify-end space-x-3">
          <Button variant="primary" onClick={handlePublish} disabled={isLoading}>
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Publish Announcement"}
          </Button>
        </div>
      </motion.div>

      {/* Active Announcements */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-4"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Active Announcements</h3>
        {activeAnnouncements.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm bg-gray-50 dark:bg-slate-800/40 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
            No active announcements.
          </p>
        ) : (
          activeAnnouncements.map((a) => (
            <div key={a.id} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">{a.title}</h4>
                <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">{a.content}</p>
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-center space-x-4">
                  <span>Posted: {new Date(a.createdAt).toLocaleString()}</span>
                  {a.expiresAt && <span>Expires: {new Date(a.expiresAt).toLocaleString()}</span>}
                </div>
              </div>
              <Button
                variant="outline"
                className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 border-red-200 dark:border-red-900"
                onClick={() => handleDelete(a.id)}
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                Delete
              </Button>
            </div>
          ))
        )}
      </motion.div>
    </div>
  );
}
