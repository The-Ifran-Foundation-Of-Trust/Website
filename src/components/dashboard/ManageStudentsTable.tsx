"use client";

import { useState, useEffect } from "react";
import { Edit2, Trash2, BarChart2, Search, Loader2 } from "lucide-react";
import { AnalyticsModal } from "./AnalyticsModal";
import { EditStudentModal } from "./EditStudentModal";
import { DeleteStudentModal } from "./DeleteStudentModal";
import { api, Student } from "@/lib/api";
import { RankNameplate } from "@/components/ui/RankNameplate";

export function ManageStudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [assignedClasses, setAssignedClasses] = useState<string[]>(["Class VI", "Class IX", "Class XI"]);
  const [selectedClass, setSelectedClass] = useState<string>("Class VI");

  const [selectedStudentForAnalytics, setSelectedStudentForAnalytics] = useState<Student | null>(null);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<Student | null>(null);
  const [selectedStudentForDelete, setSelectedStudentForDelete] = useState<{ id: number; name: string } | null>(null);

  // Fetch Teacher's Assigned Classes on mount
  useEffect(() => {
    api
      .getTeacherProfile()
      .then((profile) => {
        if (profile && profile.assignedClasses && profile.assignedClasses.length > 0) {
          setAssignedClasses(profile.assignedClasses);
          setSelectedClass(profile.assignedClasses[0]);
        }
      })
      .catch(console.error);
  }, []);

  // Fetch Students Strictly for the Selected Class (Class-Isolated)
  const fetchClassStudents = async (cls: string) => {
    try {
      setIsLoading(true);
      const data = await api.getStudentsByClass(cls);
      setStudents(data);
    } catch (err) {
      console.error("Failed to load class students", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass) {
      fetchClassStudents(selectedClass);
    }
  }, [selectedClass]);

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      {/* Class Selector Tab Bar & Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Assigned Classes Selector Tabs */}
        <div className="flex items-center space-x-1 p-1 bg-gray-100/80 dark:bg-slate-800/80 rounded-2xl border border-gray-200/50 dark:border-slate-700/60">
          {assignedClasses.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedClass === cls
                  ? "bg-white dark:bg-[#0b1120] text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              {cls}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400 dark:text-slate-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 dark:border-slate-800 rounded-xl leading-5 bg-white dark:bg-[#050505] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:text-sm shadow-sm"
            placeholder={`Search ${selectedClass} students...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden flex flex-col">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto flex-1">
          <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-800">
            <thead className="bg-gray-50/50 dark:bg-slate-800/40">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  Student
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  Roll No
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  Email
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  Class
                </th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-[#0b1120] divide-y divide-gray-50 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500 dark:text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading {selectedClass} roster...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500 dark:text-slate-400">
                    No students enrolled in {selectedClass} yet.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {index < 3 ? (
                        <RankNameplate
                          rank={(index + 1) as 1 | 2 | 3}
                          name={student.name}
                          attendance={100 - index * 2}
                        />
                      ) : (
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-xs border border-emerald-100 dark:border-emerald-900/40">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">{student.name}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600 dark:text-slate-400">
                      {student.rollNo || "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">{student.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50">
                        {student.class}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => setSelectedStudentForAnalytics(student)}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
                        title="View Analytics"
                      >
                        <BarChart2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedStudentForEdit(student)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                        title="Edit Student"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedStudentForDelete({ id: student.id, name: student.name })}
                        className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                        title="Delete Student"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800 p-4 space-y-4">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
              Loading {selectedClass} roster...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-slate-400">
              No students enrolled in {selectedClass} yet.
            </div>
          ) : (
            filteredStudents.map((student, index) => (
              <div
                key={student.id}
                className="bg-white dark:bg-[#0b1120] border border-gray-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md"
              >
                <div className="mb-4">
                  {index < 3 ? (
                    <div className="transform scale-[0.85] origin-top-left -mb-4">
                      <RankNameplate
                        rank={(index + 1) as 1 | 2 | 3}
                        name={student.name}
                        attendance={100 - index * 2}
                      />
                    </div>
                  ) : (
                    <p className="font-bold text-gray-900 dark:text-white text-lg">{student.name}</p>
                  )}
                  <div className="flex items-center mt-1 text-sm text-gray-500 dark:text-slate-400 space-x-2">
                    <span className="font-mono text-xs text-gray-400 dark:text-slate-500">{student.rollNo}</span>
                    <span>•</span>
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50 text-xs font-medium">
                      {student.class}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-gray-50 dark:border-slate-800">
                  <span className="text-xs text-gray-400 dark:text-slate-500 truncate max-w-[120px]">{student.email}</span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setSelectedStudentForAnalytics(student)}
                      className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors bg-gray-50 dark:bg-slate-800/80"
                    >
                      <BarChart2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSelectedStudentForEdit(student)}
                      className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors bg-gray-50 dark:bg-slate-800/80"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSelectedStudentForDelete({ id: student.id, name: student.name })}
                      className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors bg-gray-50 dark:bg-slate-800/80"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <AnalyticsModal
        isOpen={!!selectedStudentForAnalytics}
        onClose={() => setSelectedStudentForAnalytics(null)}
        studentName={selectedStudentForAnalytics?.name || ""}
        studentId={selectedStudentForAnalytics?.id}
      />

      <EditStudentModal
        isOpen={!!selectedStudentForEdit}
        onClose={() => {
          setSelectedStudentForEdit(null);
          if (selectedClass) fetchClassStudents(selectedClass);
        }}
        studentId={selectedStudentForEdit?.id || 0}
        studentName={selectedStudentForEdit?.name || ""}
        studentUsername={selectedStudentForEdit?.username}
        studentEmail={selectedStudentForEdit?.email}
        studentClass={selectedStudentForEdit?.class}
      />

      <DeleteStudentModal
        isOpen={!!selectedStudentForDelete}
        onClose={() => setSelectedStudentForDelete(null)}
        studentName={selectedStudentForDelete?.name || ""}
        onConfirm={async () => {
          if (selectedStudentForDelete?.id) {
            try {
              await api.deleteStudent(selectedStudentForDelete.id);
              if (selectedClass) fetchClassStudents(selectedClass);
            } catch (err) {
              console.error("Failed to delete student:", err);
            }
          }
        }}
      />
    </div>
  );
}
