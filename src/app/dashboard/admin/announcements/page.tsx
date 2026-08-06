"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Megaphone, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expiryHours, setExpiryHours] = useState<number>(24);
  const [isLoading, setIsLoading] = useState(false);
  const [activeAnnouncements, setActiveAnnouncements] = useState<any[]>([]);

  const fetchAnnouncements = () => {
    api.getAnnouncements().then(setActiveAnnouncements).catch(console.error);
  };

  useState(() => {
    fetchAnnouncements();
  });

  const handlePublish = async () => {
    if (!title || !content) return alert("Title and content required");
    setIsLoading(true);
    try {
      await api.createAnnouncement(title, content, expiryHours);
      alert("Announcement published!");
      setTitle("");
      setContent("");
      fetchAnnouncements();
    } catch (err) {
      console.error(err);
      alert("Failed to publish announcement");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await api.deleteAnnouncement(id);
      fetchAnnouncements();
    } catch (err) {
      console.error(err);
      alert("Failed to delete announcement");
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
            You can only have ONE active announcement at a time. Publishing a new announcement will automatically replace the existing one across all student and teacher dashboards.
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
              placeholder="e.g. Center closed tomorrow due to heavy rain"
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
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
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Expiry Duration</label>
            <select
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white"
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
        <div className="p-6 border-t border-gray-50 bg-gray-50/30 flex justify-end space-x-3">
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
          <p className="text-gray-500 text-sm bg-gray-50 p-4 rounded-xl border border-gray-100">No active announcements.</p>
        ) : (
          activeAnnouncements.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h4 className="font-semibold text-gray-900">{a.title}</h4>
                <p className="text-gray-600 text-sm mt-1">{a.content}</p>
                <div className="text-xs text-gray-400 mt-3 flex items-center space-x-4">
                  <span>Posted: {new Date(a.createdAt).toLocaleString()}</span>
                  {a.expiresAt && <span>Expires: {new Date(a.expiresAt).toLocaleString()}</span>}
                </div>
              </div>
              <Button variant="outline" className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200" onClick={() => handleDelete(a.id)}>
                Delete
              </Button>
            </div>
          ))
        )}
      </motion.div>
    </div>
  );
}
