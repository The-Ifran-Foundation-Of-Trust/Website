"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Edit2, Trash2, ChevronRight, BarChart2, Library } from "lucide-react";
import { Button } from "@/components/ui/Button";

const MOCK_LIBRARY_STUDENTS = [
  { id: 1, username: "lib_aarav", name: "Aarav Sharma", email: "aarav@tift.edu", visits: 12 },
  { id: 2, username: "lib_diya", name: "Diya Patel", email: "diya@tift.edu", visits: 8 },
  { id: 3, username: "lib_rohan", name: "Rohan Kumar", email: "rohan@tift.edu", visits: 24 },
];

export default function ManageLibraryStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = MOCK_LIBRARY_STUDENTS.filter(s => {
    if (searchTerm && !s.name.toLowerCase().includes(searchTerm.toLowerCase()) && !s.username.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Library Students</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Library Members
          </motion.h1>
        </div>
        
        <Button variant="primary" className="flex items-center shadow-sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search members..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Member Name</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Username</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Email</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Visits (Month)</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => (
                <tr key={student.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-900">{student.name}</td>
                  <td className="py-4 px-6 text-gray-500">{student.username}</td>
                  <td className="py-4 px-6 text-gray-500">{student.email}</td>
                  <td className="py-4 px-6 text-gray-900 font-medium">{student.visits}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end space-x-2">
                      <button className="p-2 text-gray-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors" title="Analytics">
                        <BarChart2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-500">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
