"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Edit2, Trash2, ChevronRight, BarChart2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { EditTeacherModal } from "@/components/dashboard/EditTeacherModal";
import { TeacherAnalyticsModal } from "@/components/dashboard/TeacherAnalyticsModal";

interface Teacher {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  rollNo?: string;
  assignedClasses?: string[];
  classes?: string[];
}

export default function ManageTeachersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [analyzingTeacher, setAnalyzingTeacher] = useState<Teacher | null>(null);
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTeachers = async () => {
    try {
      setIsLoading(true);
      const data = await api.getTeachers();
      setTeachers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load teachers:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filtered = teachers.filter((t) => {
    if (
      searchTerm &&
      !t.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !t.username.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !t.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !(t.rollNo && t.rollNo.toLowerCase().includes(searchTerm.toLowerCase()))
    ) {
      return false;
    }
    return true;
  });

  const confirmDelete = async () => {
    if (!deletingTeacher) return;
    try {
      setDeleteLoading(true);
      await api.deleteTeacher(deletingTeacher.id);
      setDeletingTeacher(null);
      fetchTeachers();
    } catch (err) {
      console.error("Failed to delete teacher:", err);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center text-sm text-gray-500 font-medium">
            <span className="text-gray-400">Dashboard</span>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="text-gray-900">Manage Teachers</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold text-gray-900 tracking-tight"
          >
            Faculty Directory
          </motion.h1>
        </div>
      </div>

      {/* Search Filter */}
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
            placeholder="Search teachers by name, username, email, or ID..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Content Table */}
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
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Teacher ID</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Faculty Name</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Username</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Email</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Assigned Classes</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading faculty...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
                      <p>No teachers found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence>
                  {filtered.map((teacher) => (
                    <motion.tr
                      key={teacher.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {teacher.rollNo || `T-${String(teacher.id).padStart(2, "0")}`}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-gray-900">{teacher.name || teacher.username}</td>
                      <td className="py-4 px-6 text-gray-500">@{teacher.username}</td>
                      <td className="py-4 px-6 text-gray-500">{teacher.email}</td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1">
                          {(teacher.assignedClasses || teacher.classes || ["Class VI", "Class IX", "Class XI"]).map((c: string) => (
                            <span
                              key={c}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setAnalyzingTeacher(teacher)}
                            className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                            title="Performance Analytics"
                          >
                            <BarChart2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingTeacher(teacher)}
                            className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors"
                            title="Edit Faculty"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingTeacher(teacher)}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete Faculty"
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
              Loading faculty...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 flex flex-col items-center">
              <AlertCircle className="w-8 h-8 text-gray-400 mb-2" />
              <p>No teachers found.</p>
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((teacher) => (
                <motion.div
                  key={teacher.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-900 text-lg">{teacher.name || teacher.username}</h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {teacher.rollNo || `T-${String(teacher.id).padStart(2, "0")}`}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">@{teacher.username}</p>
                      <p className="text-xs text-gray-400 mb-3">{teacher.email}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(teacher.assignedClasses || teacher.classes || ["Class VI", "Class IX", "Class XI"]).map((c: string) => (
                          <span
                            key={c}
                            className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => setAnalyzingTeacher(teacher)}
                      className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-colors font-medium text-sm"
                    >
                      <BarChart2 className="w-4 h-4 mr-1.5" /> Analytics
                    </button>
                    <button
                      onClick={() => setEditingTeacher(teacher)}
                      className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-medium text-sm"
                    >
                      <Edit2 className="w-4 h-4 mr-1.5" /> Edit
                    </button>
                    <button
                      onClick={() => setDeletingTeacher(teacher)}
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

      {/* Real Edit Teacher Modal */}
      {editingTeacher && (
        <EditTeacherModal
          isOpen={!!editingTeacher}
          onClose={() => setEditingTeacher(null)}
          teacher={editingTeacher}
          onSuccess={() => {
            setEditingTeacher(null);
            fetchTeachers();
          }}
        />
      )}

      {/* Real Performance Analytics Modal */}
      {analyzingTeacher && (
        <TeacherAnalyticsModal
          isOpen={!!analyzingTeacher}
          onClose={() => setAnalyzingTeacher(null)}
          teacher={analyzingTeacher}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-xl border border-gray-100 text-center space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Deactivate Faculty?</h3>
            <p className="text-sm text-gray-500">
              Are you sure you want to deactivate {deletingTeacher.name || deletingTeacher.username}? Their account access will be revoked.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button variant="outline" onClick={() => setDeletingTeacher(null)} disabled={deleteLoading}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={confirmDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deactivating..." : "Deactivate"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
