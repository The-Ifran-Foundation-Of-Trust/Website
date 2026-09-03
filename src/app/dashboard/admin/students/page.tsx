"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Edit2, Trash2, ChevronRight, BarChart2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api, Student } from "@/lib/api";
import { AddStudentModal } from "@/components/dashboard/AddStudentModal";
import { EditStudentModal } from "@/components/dashboard/EditStudentModal";
import { DeleteStudentModal } from "@/components/dashboard/DeleteStudentModal";
import { AnalyticsModal } from "@/components/dashboard/AnalyticsModal";

export default function ManageStudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("All Classes");
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [analyzingStudent, setAnalyzingStudent] = useState<Student | null>(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await api.getStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load students:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = students.filter(s => {
    if (filterClass !== "All Classes" && s.class !== filterClass) return false;
    if (searchTerm && !s.name.toLowerCase().includes(searchTerm.toLowerCase()) && !s.username.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const confirmDelete = async () => {
    if (!deletingStudent) return;
    try {
      await api.deleteStudent(deletingStudent.id);
      setDeletingStudent(null);
      fetchStudents();
    } catch (err) {
      console.error("Failed to delete student:", err);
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
        
        <Button variant="primary" className="flex items-center shadow-sm" onClick={() => setIsAddOpen(true)}>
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
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-gray-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            <span className="text-sm font-medium">Loading students directory...</span>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="py-4 px-6 text-sm font-semibold text-gray-600">Student Name</th>
                    <th className="py-4 px-6 text-sm font-semibold text-gray-600">Username</th>
                    <th className="py-4 px-6 text-sm font-semibold text-gray-600">Class</th>
                    <th className="py-4 px-6 text-sm font-semibold text-gray-600">Roll No</th>
                    <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((student) => (
                      <motion.tr 
                        key={student.id} 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="py-4 px-6">
                          <div className="font-medium text-gray-900">{student.name}</div>
                          <div className="text-xs text-gray-400">{student.email}</div>
                        </td>
                        <td className="py-4 px-6 text-gray-500">{student.username}</td>
                        <td className="py-4 px-6 text-gray-500">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            {student.class}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm font-medium text-gray-700">
                            {student.rollNo || student.rollNumber || "Pending"}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end space-x-2">
                            <button 
                              onClick={() => setAnalyzingStudent(student)} 
                              className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors tooltip-trigger" 
                              title="Analytics"
                            >
                              <BarChart2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setEditingStudent(student)} 
                              className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors tooltip-trigger" 
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setDeletingStudent(student)} 
                              className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors tooltip-trigger" 
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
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

            {/* Mobile Card View */}
            <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50">
              <AnimatePresence>
                {filtered.map((student) => (
                  <motion.div 
                    key={student.id} 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
                    className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg mb-1">{student.name}</h3>
                        <p className="text-sm text-gray-500 mb-2">@{student.username}</p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          {student.class}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
                        {student.rollNo || student.rollNumber || "No Roll"}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                      <button 
                        onClick={() => setAnalyzingStudent(student)} 
                        className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-colors font-medium text-sm"
                      >
                        <BarChart2 className="w-4 h-4 mr-1.5" /> Analytics
                      </button>
                      <button 
                        onClick={() => setEditingStudent(student)} 
                        className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-medium text-sm"
                      >
                        <Edit2 className="w-4 h-4 mr-1.5" /> Edit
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
              {filtered.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  No students found matching your criteria.
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>

      {/* Real Modals */}
      <AddStudentModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSuccess={() => {
          setIsAddOpen(false);
          fetchStudents();
        }}
      />

      {editingStudent && (
        <EditStudentModal
          isOpen={!!editingStudent}
          onClose={() => setEditingStudent(null)}
          studentId={editingStudent.id}
          studentName={editingStudent.name}
          studentEmail={editingStudent.email}
          studentClass={editingStudent.class}
          onSuccess={() => {
            setEditingStudent(null);
            fetchStudents();
          }}
        />
      )}

      {deletingStudent && (
        <DeleteStudentModal
          isOpen={!!deletingStudent}
          onClose={() => setDeletingStudent(null)}
          studentName={deletingStudent.name}
          onConfirm={confirmDelete}
        />
      )}

      {analyzingStudent && (
        <AnalyticsModal
          isOpen={!!analyzingStudent}
          onClose={() => setAnalyzingStudent(null)}
          studentName={analyzingStudent.name}
          studentId={analyzingStudent.id}
        />
      )}
    </div>
  );
}
