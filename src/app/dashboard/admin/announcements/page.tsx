"use client";

import { motion } from "framer-motion";
import { ChevronRight, Megaphone, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AnnouncementsPage() {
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
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Announcement Message</label>
            <textarea 
              rows={4}
              placeholder="Provide more details here..."
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Expiry Duration</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white appearance-none">
                <option>24 Hours</option>
                <option>3 Days</option>
                <option>8 Days</option>
                <option>Custom Date</option>
              </select>
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-gray-50 bg-gray-50/30 flex justify-end space-x-3">
          <Button variant="outline">Delete Active</Button>
          <Button variant="primary">Publish Announcement</Button>
        </div>
      </motion.div>
    </div>
  );
}
