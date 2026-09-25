"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Trash2, ChevronRight, BarChart2, Loader2, AlertCircle } from "lucide-react";
import { api, Student } from "@/lib/api";
import { LibraryMemberAnalyticsModal } from "@/components/dashboard/LibraryMemberAnalyticsModal";
import { DeleteStudentModal } from "@/components/dashboard/DeleteStudentModal";

export default function ManageLibraryStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [analyzingStudent, setAnalyzingStudent] = useState<Student | null>(null);

  const fetchLibraryStudents = async () => {
    try {
      setIsLoading(true);
      const data = await api.getLibraryStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load library students:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLibraryStudents();
  }, []);

  const filtered = students.filter((s) => {
    if (
      searchTerm &&
      !s.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !s.username.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !s.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !(s.rollNo && s.rollNo.toLowerCase().includes(searchTerm.toLowerCase()))
    ) {
      return false;
    }
    return true;
  });

  const confirmDelete = async () => {
    if (!deletingStudent) return;
    try {
      await api.deleteStudent(deletingStudent.id);
      setDeletingStudent(null);
      fetchLibraryStudents();
    } catch (err) {
      console.error("Failed to delete library member:", err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 relative">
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
            placeholder="Search members by name, username, or ID..."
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
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">ID</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Member Name</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Username</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Email</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading members...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
                      <p>No library members found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence>
                  {filtered.map((student) => (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          {student.rollNo || `LIB-${String(student.id).padStart(2, "0")}`}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-gray-900">{student.name}</td>
                      <td className="py-4 px-6 text-gray-500">@{student.username}</td>
                      <td className="py-4 px-6 text-gray-500">{student.email}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setAnalyzingStudent(student)}
                            className="p-2 text-gray-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                            title="Analytics"
                          >
                            <BarChart2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingStudent(student)}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
              Loading members...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 flex flex-col items-center">
              <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
              <p>No library members found.</p>
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((student) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-900 text-lg">{student.name}</h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          {student.rollNo || `LIB-${String(student.id).padStart(2, "0")}`}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">@{student.username}</p>
                      <p className="text-xs text-gray-400">{student.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => setAnalyzingStudent(student)}
                      className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-purple-600 rounded-xl hover:bg-purple-50 transition-colors font-medium text-sm"
                    >
                      <BarChart2 className="w-4 h-4 mr-1.5" /> Analytics
                    </button>
                    <button
                      onClick={() => setDeletingStudent(student)}
                      className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors font-medium text-sm"
                    >
                      <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
        <DeleteStudentModal
          isOpen={!!deletingStudent}
          onClose={() => setDeletingStudent(null)}
          studentName={deletingStudent.name}
          onConfirm={confirmDelete}
        />
      )}

      {/* Library Member Analytics Modal */}
      {analyzingStudent && (
        <LibraryMemberAnalyticsModal
          isOpen={!!analyzingStudent}
          onClose={() => setAnalyzingStudent(null)}
          studentName={analyzingStudent.name}
          studentId={analyzingStudent.id}
        />
      )}
    </div>
  );
}
