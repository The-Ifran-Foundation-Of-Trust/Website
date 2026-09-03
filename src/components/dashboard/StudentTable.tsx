"use client";

import { useState, useEffect } from "react";
import { Search, ChevronDown, BarChart2, Loader2 } from "lucide-react";
import { AnalyticsModal } from "./AnalyticsModal";
import { api, Student } from "@/lib/api";

export function StudentTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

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

  const filteredStudents = students.filter((student) => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = selectedClass === "All Classes" || student.class === selectedClass;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="w-full flex flex-col h-full space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm shadow-sm transition-shadow"
            placeholder="Search student..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Dropdown */}
        <div className="relative w-full sm:w-48">
          <button
            type="button"
            className="w-full bg-white border border-gray-200 rounded-xl shadow-sm pl-4 pr-10 py-2.5 text-left cursor-default focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:text-sm"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span className="block truncate">{selectedClass}</span>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </span>
          </button>

          {isDropdownOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-xl py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
              {["All Classes", "Class VI", "Class IX", "Class XI"].map((c) => (
                <div
                  key={c}
                  className="cursor-default select-none relative py-2 pl-4 pr-9 hover:bg-emerald-50 hover:text-emerald-900 transition-colors"
                  onClick={() => {
                    setSelectedClass(c);
                    setIsDropdownOpen(false);
                  }}
                >
                  <span className="block truncate">{c}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto flex-1">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Student Name
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Username
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Class
                </th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Analytics
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-2" />
                    Loading students...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-gray-500">
                    No students found matching your search.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-emerald-700 font-medium text-xs">
                            {student.name.split(" ").map(n => n[0]).join("")}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">@{student.username}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-medium rounded-full bg-blue-50 text-blue-700">
                        {student.class}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => setSelectedStudent(student)}
                        className="inline-flex items-center text-emerald-600 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <BarChart2 className="w-4 h-4 mr-2" />
                        View Analytics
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
              No students found matching your search.
            </div>
          ) : (
            filteredStudents.map((student) => (
              <div key={student.id} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex flex-col transition-all hover:shadow-md">
                <div className="flex items-center mb-4">
                  <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-700 font-bold text-sm">
                      {student.name.split(" ").map(n => n[0]).join("")}
                    </span>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="font-bold text-gray-900 text-base">{student.name}</p>
                    <div className="flex items-center text-sm text-gray-500 space-x-2 mt-0.5">
                      <span>@{student.username}</span>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium">{student.class}</span>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedStudent(student)}
                  className="w-full inline-flex items-center justify-center text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-4 py-3 rounded-xl transition-colors font-medium border border-emerald-100/50"
                >
                  <BarChart2 className="w-4 h-4 mr-2" />
                  View Analytics
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <AnalyticsModal 
        isOpen={!!selectedStudent} 
        onClose={() => setSelectedStudent(null)} 
        studentName={selectedStudent?.name || ""} 
        studentId={selectedStudent?.id}
      />
    </div>
  );
}
