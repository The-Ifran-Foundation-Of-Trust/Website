"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, MoreVertical, Edit2, Trash2, ChevronRight, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

const MOCK_STUDENTS = [
  { id: 1, username: "aarav_vi", name: "Aarav Sharma", class: "Class VI", attendance: "92%" },
  { id: 2, username: "diya_ix", name: "Diya Patel", class: "Class IX", attendance: "88%" },
  { id: 3, username: "rohan_xi", name: "Rohan Kumar", class: "Class XI", attendance: "95%" },
  { id: 4, username: "ananya_vi", name: "Ananya Singh", class: "Class VI", attendance: "78%" },
  { id: 5, username: "ishaan_ix", name: "Ishaan Gupta", class: "Class IX", attendance: "82%" },
];

export default function ManageStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("All Classes");

  const filtered = MOCK_STUDENTS.filter(s => {
    if (filterClass !== "All Classes" && s.class !== filterClass) return false;
    if (searchTerm && !s.name.toLowerCase().includes(searchTerm.toLowerCase()) && !s.username.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Manage Students</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Student Directory
          </motion.h1>
        </div>
        
        <Button variant="primary" className="flex items-center shadow-sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Student
        </Button>
      </div>

      {/* Filters */}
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
            placeholder="Search students..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-white"
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
        >
          <option>All Classes</option>
          <option>Class VI</option>
          <option>Class IX</option>
          <option>Class XI</option>
        </select>
      </motion.div>

      {/* Table */}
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
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Student Name</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Username</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Class</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Attendance</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, i) => (
                <tr key={student.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{student.name}</div>
                  </td>
                  <td className="py-4 px-6 text-gray-500">{student.username}</td>
                  <td className="py-4 px-6 text-gray-500">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      {student.class}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">{student.attendance}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end space-x-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors tooltip-trigger" title="Analytics">
                        <BarChart2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors tooltip-trigger" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors tooltip-trigger" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-500">
                    No students found matching your criteria.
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
