"use client";

import { motion } from "framer-motion";
import { ChevronRight, BarChart2, Award, User } from "lucide-react";

const MOCK_PEERS = [
  { id: 1, name: "Ahmed Khan", username: "ahmed_k", rank: 1, streak: "45 Days", hours: 120 },
  { id: 2, name: "Sara Ali", username: "sara_a", rank: 2, streak: "42 Days", hours: 115 },
  { id: 3, name: "Vikram Singh", username: "vikram_s", rank: 3, streak: "38 Days", hours: 102 },
  { id: 4, name: "Rohan Sharma (You)", username: "rohan_lib", rank: 14, streak: "12 Days", hours: 45 },
  { id: 5, name: "Diya Patel", username: "diya_p", rank: 15, streak: "11 Days", hours: 42 },
];

export default function LibraryStudentsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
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

      <div className="space-y-4">
        {MOCK_PEERS.map((peer, i) => (
          <motion.div 
            key={peer.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`rounded-2xl border shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow ${
              peer.username === 'rohan_lib' ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-gray-100'
            }`}
          >
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 border ${
                peer.rank <= 3 ? 'bg-amber-100 border-amber-200 text-amber-600' : 'bg-gray-100 border-gray-200 text-gray-500'
              }`}>
                <span className="font-bold text-lg">#{peer.rank}</span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className={`text-lg font-semibold ${peer.username === 'rohan_lib' ? 'text-blue-900' : 'text-gray-900'}`}>
                    {peer.name}
                  </h3>
                </div>
                <p className="text-sm text-gray-500 flex items-center mt-1">
                  <User className="w-3.5 h-3.5 mr-1" />
                  @{peer.username}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 w-full md:w-auto mt-4 md:mt-0">
              <div className="text-center">
                <p className="text-xs text-gray-500 font-medium">Streak</p>
                <p className="text-sm font-bold text-gray-900 flex items-center mt-1">
                  <Award className="w-4 h-4 mr-1 text-orange-500" />
                  {peer.streak}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500 font-medium">Total Hours</p>
                <p className="text-sm font-bold text-gray-900 mt-1">{peer.hours}h</p>
              </div>
              
              <button className="flex items-center justify-center px-4 py-2 bg-white border border-gray-200 text-blue-600 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-colors font-medium text-sm ml-4">
                <BarChart2 className="w-4 h-4 mr-1.5" />
                Analytics
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
