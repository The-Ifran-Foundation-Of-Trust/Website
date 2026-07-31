"use client";

<<<<<<< HEAD
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Megaphone, Clock, AlertCircle, Trash2 } from "lucide-react";
=======
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Megaphone, AlertCircle, Loader2 } from "lucide-react";
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expiryHours, setExpiryHours] = useState<number>(24);
<<<<<<< HEAD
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

=======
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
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
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Expiry Duration</label>
<<<<<<< HEAD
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
=======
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
          </div>

          {message && <p className="text-sm font-medium text-emerald-600">{message}</p>}
        </div>
        <div className="p-6 border-t border-gray-50 bg-gray-50/30 flex justify-end space-x-3">
<<<<<<< HEAD
          <Button variant="primary" onClick={handlePublish} disabled={loading || !title.trim() || !content.trim()}>
            Publish Announcement
=======
          <Button variant="primary" onClick={handlePublish} disabled={isLoading}>
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Publish Announcement"}
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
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
