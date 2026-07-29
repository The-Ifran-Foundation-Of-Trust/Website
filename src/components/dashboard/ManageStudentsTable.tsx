"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, BarChart2, Search, Loader2 } from "lucide-react";
import { AnalyticsModal } from "./AnalyticsModal";
import { AddStudentModal } from "./AddStudentModal";
import { EditStudentModal } from "./EditStudentModal";
import { DeleteStudentModal } from "./DeleteStudentModal";
import { api, Student } from "@/lib/api";
import { RankNameplate } from "@/components/ui/RankNameplate";
import { cn } from "@/lib/utils";

export function ManageStudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudentForAnalytics, setSelectedStudentForAnalytics] = useState<{ id: number; name: string } | null>(null);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<string | null>(null);
  const [selectedStudentForDelete, setSelectedStudentForDelete] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const data = await api.getStudents();
        setStudents(data);
      } catch (err) {
        console.error("Failed to load students", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    student.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:text-sm shadow-sm"
            placeholder="Search students to manage..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Student
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto flex-1">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Username</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Class</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading students...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    No students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {index < 3 ? (
                        <div className="flex items-center space-x-2">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-xs font-bold",
                            index === 0 && "bg-amber-100 text-amber-800 border border-amber-200",
                            index === 1 && "bg-slate-100 text-slate-700 border border-slate-200",
                            index === 2 && "bg-amber-700/10 text-amber-900 border border-amber-800/20"
                          )}>
                            #{index + 1}
                          </span>
                          <span className="text-sm font-semibold text-gray-900">{student.name}</span>
                        </div>
                      ) : (
                        <div className="text-sm font-medium text-gray-900">{student.name}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">@{student.username}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-medium rounded-full bg-blue-50 text-blue-700">
                        {student.class}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button 
                        onClick={() => setSelectedStudentForAnalytics({ id: student.id, name: student.name })}
                        className="inline-flex items-center justify-center p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="View Analytics"
                      >
                        <BarChart2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => setSelectedStudentForEdit(student.name)}
                        className="inline-flex items-center justify-center p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Student"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => setSelectedStudentForDelete(student.name)}
                        className="inline-flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Student"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden flex flex-col p-4 space-y-4 bg-gray-50 flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
              Loading students...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500">
              No students found.
            </div>
          ) : (
            filteredStudents.map((student, index) => (
              <div key={student.id} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md">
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
                    <p className="font-bold text-gray-900 text-lg">{student.name}</p>
                  )}
                  <div className="flex items-center mt-1 text-sm text-gray-500 space-x-2">
                    <span>@{student.username}</span>
                    <span>•</span>
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium">{student.class}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-400 truncate max-w-[120px]">{student.email}</span>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => setSelectedStudentForAnalytics({ id: student.id, name: student.name })}
                      className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors bg-gray-50"
                    >
                      <BarChart2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setSelectedStudentForEdit(student.name)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors bg-gray-50"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setSelectedStudentForDelete(student.name)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors bg-gray-50"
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
      
      <AddStudentModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <EditStudentModal 
        isOpen={!!selectedStudentForEdit}
        onClose={() => setSelectedStudentForEdit(null)}
        studentName={selectedStudentForEdit || ""}
      />

      <DeleteStudentModal 
        isOpen={!!selectedStudentForDelete}
        onClose={() => setSelectedStudentForDelete(null)}
        studentName={selectedStudentForDelete || ""}
      />
    </div>
  );
}
