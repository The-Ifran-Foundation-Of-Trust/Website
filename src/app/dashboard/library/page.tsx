"use client";

import { motion } from "framer-motion";
import { BookOpen, Search, Clock, Award } from "lucide-react";


export default function LibraryDashboardPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2"
      >
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Library Dashboard</h1>
        <p className="text-gray-500">Welcome to your digital reading lounge.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Books Read", value: "24", icon: BookOpen, color: "text-blue-500", bg: "bg-blue-50" },
          { title: "Currently Borrowed", value: "3", icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
          { title: "Reading Streak", value: "12 Days", icon: Award, color: "text-emerald-500", bg: "bg-emerald-50" },
          { title: "Wishlist", value: "8", icon: Search, color: "text-purple-500", bg: "bg-purple-50" },
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="p-6 flex flex-col justify-center gap-4 hover:shadow-lg transition-shadow bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-gray-500 text-sm font-medium">{stat.title}</h3>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="p-12 text-center border-dashed border-2 border-gray-200 rounded-xl bg-gray-50/50">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700">Digital Archives (Coming Soon)</h3>
          <p className="text-gray-500 mt-2 max-w-md mx-auto">
            The backend team is working hard to connect your library data. Check back soon for the full experience!
          </p>
        </div>
      </motion.div>
    </div>
  );
}
