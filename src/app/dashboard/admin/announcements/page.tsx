"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Megaphone, AlertCircle, Loader2, CheckCircle2, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api, Announcement } from "@/lib/api";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expiryHours, setExpiryHours] = useState<number>(24);
  const [targetAudience, setTargetAudience] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const [activeAnnouncements, setActiveAnnouncements] = useState<Announcement[]>([]);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchAnnouncements = async () => {
    try {
      const data = await api.getAnnouncements("ADMIN");
      setActiveAnnouncements(data || []);
    } catch (err) {
      console.error("Failed to fetch announcements:", err);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handlePublish = async () => {
    if (!title || !content) {
      setFeedback({ type: "error", message: "Title and content are required." });
      return;
    }
    setIsLoading(true);
    setFeedback(null);
    try {
      await api.createAnnouncement(title, content, expiryHours, targetAudience);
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
            <span className="text-gray-900">Announcements</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Announcement Broadcast Engine
          </motion.h1>
        </div>
      </div>

      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3"
      >
        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <h4 className="text-sm font-medium text-amber-900">Targeted Broadcast Channels</h4>
          <p className="text-xs text-amber-700 mt-1">
            Choose whether to broadcast globally or direct your message to teachers, specific student classes, or library students.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center space-x-2">
          <Megaphone className="w-5 h-5 text-emerald-600" />
          <h3 className="text-lg font-semibold text-gray-900">Compose Broadcast</h3>
        </div>
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Announcement Title</label>
            <input
              type="text"
              placeholder="e.g. Schedule Change or Center Notice"
              className="w-full px-4 py-2.5 border border-gray-200 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Announcement Message</label>
            <textarea
              rows={4}
              placeholder="Provide more details here..."
              className="w-full px-4 py-3 border border-gray-200 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none text-sm"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" /> Target Audience
              </label>
              <select
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white text-gray-900 text-sm"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                disabled={isLoading}
              >
                <option value="ALL">All Users (Global Broadcast)</option>
                <option value="TEACHER">Teachers Only</option>
                <option value="STUDENT">All Academic Students</option>
                <option value="LIBRARY">Library Students Only</option>
                <option value="Class VI">Class VI Only</option>
                <option value="Class IX">Class IX Only</option>
                <option value="Class XI">Class XI Only</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Expiry Duration</label>
              <select
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white text-gray-900 text-sm"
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
        </div>
        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end space-x-3">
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
        <h3 className="text-lg font-semibold text-gray-900">Active Announcements</h3>
        {activeAnnouncements.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500 bg-white rounded-2xl border border-gray-100">
            No active announcements found.
          </div>
        ) : (
          <div className="space-y-3">
            {activeAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{ann.title}</h4>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        (ann.targetAudience || "ALL").toUpperCase() === "ALL"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : ["TEACHER", "TEACHERS"].includes((ann.targetAudience || "").toUpperCase())
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : ["LIBRARY", "LIBRARY_STUDENT"].includes((ann.targetAudience || "").toUpperCase())
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : ["STUDENT", "STUDENTS"].includes((ann.targetAudience || "").toUpperCase())
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-indigo-50 text-indigo-700 border-indigo-200"
                      }`}
                    >
                      {(ann.targetAudience || "ALL").toUpperCase() === "ALL"
                        ? "Global"
                        : ["TEACHER", "TEACHERS"].includes((ann.targetAudience || "").toUpperCase())
                        ? "Teachers"
                        : ["LIBRARY", "LIBRARY_STUDENT"].includes((ann.targetAudience || "").toUpperCase())
                        ? "Library Members"
                        : ["STUDENT", "STUDENTS"].includes((ann.targetAudience || "").toUpperCase())
                        ? "All Students"
                        : ann.targetAudience}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{ann.content}</p>
                  <p className="text-xs text-gray-400">
                    Posted on {new Date(ann.createdAt).toLocaleDateString()} at{" "}
                    {new Date(ann.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(ann.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0"
                  title="Delete Announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
