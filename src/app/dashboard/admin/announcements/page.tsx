"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Megaphone, Clock, AlertCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expiryHours, setExpiryHours] = useState<number>(24);
  const [activeAnnouncement, setActiveAnnouncement] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadAnnouncements = () => {
    api.getAnnouncements()
      .then((res) => {
        if (res && res.length > 0) {
          setActiveAnnouncement(res[0]);
        } else {
          setActiveAnnouncement(null);
        }
      })
      .catch((err) => console.error("Failed to load announcements:", err));
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) return;
    setLoading(true);
    setMessage("");
    try {
      await api.createAnnouncement({ title, content, expiryHours });
      setTitle("");
      setContent("");
      setMessage("Announcement published successfully!");
      loadAnnouncements();
    } catch (err) {
      console.error("Failed to publish announcement:", err);
      setMessage("Failed to publish announcement.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteActive = async () => {
    if (!activeAnnouncement) return;
    setLoading(true);
    try {
      await api.deleteAnnouncement(activeAnnouncement.id);
      setActiveAnnouncement(null);
      setMessage("Active announcement deleted.");
    } catch (err) {
      console.error("Failed to delete announcement:", err);
    } finally {
      setLoading(false);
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
            Global Announcement
          </motion.h1>
        </div>
      </div>

      {activeAnnouncement && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex justify-between items-start"
        >
          <div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Active Broadcast</span>
            <h3 className="text-lg font-bold text-emerald-950 mt-1">{activeAnnouncement.title}</h3>
            <p className="text-sm text-emerald-800 mt-1">{activeAnnouncement.content}</p>
          </div>
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={handleDeleteActive} disabled={loading}>
            <Trash2 className="w-4 h-4 mr-1.5" /> Delete Active
          </Button>
        </motion.div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3"
      >
        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
        <div>
          <h4 className="text-sm font-medium text-amber-900">Important Note</h4>
          <p className="text-sm text-amber-700 mt-1">
            Publishing a new announcement will automatically broadcast across all student, teacher, and library staff dashboards.
          </p>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center space-x-2">
          <Megaphone className="w-5 h-5 text-emerald-600" />
          <h3 className="text-lg font-semibold text-gray-900">Create Announcement</h3>
        </div>
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Announcement Title</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Center closed tomorrow due to heavy rain"
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Announcement Message</label>
            <textarea 
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Provide more details here..."
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Expiry Duration</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select 
                value={expiryHours}
                onChange={(e) => setExpiryHours(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white appearance-none"
              >
                <option value={24}>24 Hours</option>
                <option value={72}>3 Days</option>
                <option value={192}>8 Days</option>
                <option value={0}>No Expiry</option>
              </select>
            </div>
          </div>

          {message && <p className="text-sm font-medium text-emerald-600">{message}</p>}
        </div>
        <div className="p-6 border-t border-gray-50 bg-gray-50/30 flex justify-end space-x-3">
          <Button variant="primary" onClick={handlePublish} disabled={loading || !title.trim() || !content.trim()}>
            Publish Announcement
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
