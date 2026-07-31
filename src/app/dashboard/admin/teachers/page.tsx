"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Edit2, Trash2, ChevronRight, BarChart2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
<<<<<<< HEAD
=======

>>>>>>> 638f579d2de093283737eb766929841a0eefb986
import { api } from "@/lib/api";

export default function ManageTeachersPage() {
  const [searchTerm, setSearchTerm] = useState("");
<<<<<<< HEAD
  const [teachers, setTeachers] = useState<Array<{ id: number; username: string; name: string; email: string; classes?: string[] }>>([]);
  const [modalOpen, setModalOpen] = useState<string | null>(null);

  const fetchTeachers = () => {
    api.getAdminTeachers()
      .then((res) => {
        const formatted = res.map((t) => ({
          id: t.id,
          username: t.username,
          name: t.name || t.username,
          email: t.email || `${t.username}@tift.edu`,
          classes: ["Faculty"],
        }));
        setTeachers(formatted);
      })
      .catch((err) => console.error("Failed to load teachers:", err));
  };

  useEffect(() => {
    fetchTeachers();
=======
  const [teachers, setTeachers] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState<string | null>(null);

  useEffect(() => {
    api.getAdminTeachers().then(setTeachers).catch(console.error);
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
  }, []);

  const filtered = teachers.filter(s => {
    if (searchTerm && !s.name.toLowerCase().includes(searchTerm.toLowerCase()) && !s.username.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

<<<<<<< HEAD
  const handleDelete = async (id: number) => {
    try {
      await api.deleteTeacher(id);
      setTeachers(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error("Failed to delete teacher:", err);
    }
=======
  const handleDelete = (id: number) => {
    api.deleteTeacher(id).then(() => {
      setTeachers(prev => prev.filter(t => t.id !== id));
    }).catch(console.error);
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 relative">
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
        
        <Button variant="primary" className="flex items-center shadow-sm" onClick={() => setModalOpen("add")}>
          <Plus className="w-4 h-4 mr-2" />
          Add Teacher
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
            placeholder="Search teachers..." 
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
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Teacher Name</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Username</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Email</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Assigned Classes</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((teacher) => (
                  <motion.tr 
                    key={teacher.id} 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="py-4 px-6 font-medium text-gray-900">{teacher.name}</td>
                    <td className="py-4 px-6 text-gray-500">{teacher.username}</td>
                    <td className="py-4 px-6 text-gray-500">{teacher.email}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1">
<<<<<<< HEAD
                        {(teacher.classes || []).map(c => (
                          <span key={c} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
=======
                        {(teacher.classes || ["N/A"]).map((c: string) => (
                          <span key={c} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => setModalOpen("analytics")} className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors" title="Analytics">
                          <BarChart2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => setModalOpen("edit")} className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors" title="Edit">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(teacher.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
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
                    No teachers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50">
          <AnimatePresence>
            {filtered.map((teacher) => (
              <motion.div 
                key={teacher.id} 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
                className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-1">{teacher.name}</h3>
                    <p className="text-sm text-gray-500 mb-2">@{teacher.username}</p>
                    <p className="text-xs text-gray-400 mb-3">{teacher.email}</p>
                    <div className="flex flex-wrap gap-1.5">
<<<<<<< HEAD
                      {(teacher.classes || []).map(c => (
=======
                      {(teacher.classes || ["N/A"]).map((c: string) => (
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
                        <span key={c} className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button onClick={() => setModalOpen("analytics")} className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-colors font-medium text-sm">
                    <BarChart2 className="w-4 h-4 mr-1.5" /> Analytics
                  </button>
                  <button onClick={() => setModalOpen("edit")} className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-emerald-600 rounded-xl hover:bg-emerald-50 transition-colors font-medium text-sm">
                    <Edit2 className="w-4 h-4 mr-1.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(teacher.id)} className="flex-1 flex justify-center items-center py-2 text-gray-500 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors font-medium text-sm">
                    <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              No teachers found.
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`bg-white rounded-2xl shadow-2xl border border-gray-100 w-full overflow-hidden relative ${
                modalOpen === "analytics" ? "max-w-3xl" : "max-w-md"
              }`}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 capitalize">
                  {modalOpen === "analytics" ? "Faculty Analytics" : `${modalOpen} Teacher`}
                </h3>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                {modalOpen === "analytics" ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-center">
                        <div className="text-sm text-blue-600 font-medium mb-1">Total Classes</div>
                        <div className="text-2xl font-bold text-gray-900">24</div>
                      </div>
                      <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center">
                        <div className="text-sm text-emerald-600 font-medium mb-1">Avg Rating</div>
                        <div className="text-2xl font-bold text-gray-900">4.8/5</div>
                      </div>
                      <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-100 text-center">
                        <div className="text-sm text-purple-600 font-medium mb-1">Attendance</div>
                        <div className="text-2xl font-bold text-gray-900">98%</div>
                      </div>
                    </div>
                    
                    <div className="h-64 w-full bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-x-0 bottom-0 h-32 flex items-end justify-between px-8 pb-4 opacity-50">
                        {[60, 70, 65, 90, 85, 95, 100].map((h, i) => (
                          <div key={i} className="w-12 bg-blue-400 rounded-t-md transition-all hover:bg-blue-500" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                      <span className="text-gray-400 font-medium z-10 bg-white/80 px-4 py-2 rounded-lg backdrop-blur-sm shadow-sm">
                        Detailed Chart View Available in V2
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 text-sm py-4">
                    This is a placeholder form for {modalOpen}. Form logic will be implemented later by the backend team.
                  </div>
                )}
              </div>
              <div className="p-4 bg-gray-50/50 border-t border-gray-100 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setModalOpen(null)}>Close</Button>
                {modalOpen !== "analytics" && (
                  <Button variant="primary" onClick={() => setModalOpen(null)}>Save Changes</Button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
