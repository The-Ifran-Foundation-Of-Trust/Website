"use client";

import { useState, useEffect } from "react";
import { Image as ImageIcon, Loader2, Download, Calendar as CalendarIcon, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export default function StudentStatsPage() {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const [csvTimeframe, setCsvTimeframe] = useState<"month" | "week">("month");
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const now = new Date();
  const currentMonthName = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const currentYear = now.getFullYear();
  const currentMonthIndex = now.getMonth();

  // Dynamic first day offset (Monday-first: Mon=0, Tue=1, ..., Sun=6)
  const firstDayWeekday = (new Date(currentYear, currentMonthIndex, 1).getDay() + 6) % 7;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [calData, infoData] = await Promise.all([
          api.getStudentAttendanceCalendar(period),
          api.getStudentInfo()
        ]);

        if (period === "month") {
          const recordMap = new Map<number, string>();
          if (Array.isArray(calData)) {
            calData.forEach((item: any) => {
              if (item && typeof item.day === "number") {
                recordMap.set(item.day, item.status ? item.status.toLowerCase() : "unmarked");
              }
            });
          }

          const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
          const todayDate = now.getDate();
          const denseMonthData = [];

          for (let d = 1; d <= daysInMonth; d++) {
            const dayDate = new Date(currentYear, currentMonthIndex, d);
            const dayOfWeek = dayDate.getDay(); // 0 = Sun, 5 = Fri
            let status = recordMap.get(d);
            if (!status) {
              if (dayOfWeek === 5) {
                status = "holiday";
              } else if (d > todayDate) {
                status = "future";
              } else {
                status = "unmarked";
              }
            }
            denseMonthData.push({ day: d, status });
          }
          setCalendarData(denseMonthData);
        } else {
          setCalendarData(calData || []);
        }

        setStudentInfo(infoData);
      } catch (err) {
        console.error("Failed to load attendance calendar:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [period]);

  const handleDownloadCsv = () => {
    let recordsToExport = [...calendarData];
    if (csvTimeframe === "week") {
      recordsToExport = recordsToExport.slice(-7);
    }

    const monthName = now.toLocaleDateString("en-US", { month: "long" });
    const weekNum = Math.ceil(now.getDate() / 7);
    const sanitizedStudent = (studentInfo?.name || "Student").replace(/\s+/g, "_");
    const rollNo = (studentInfo as any)?.rollNo || (studentInfo as any)?.rollNumber || "";
    const escapedRollNo = rollNo ? `="${rollNo}"` : `""`;
    const studentName = studentInfo?.name || "Student";

    const headers = ["Roll No", "Student Name", "Date", "Day", "Status"];
    const rows = recordsToExport.map((item) => {
      const dateStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}-${String(item.day).padStart(2, "0")}`;
      const dayDate = new Date(currentYear, currentMonthIndex, item.day);
      const dayName = isNaN(dayDate.getTime()) ? "" : dayDate.toLocaleDateString("en-US", { weekday: "long" });
      const statusLabel =
        item.status === "present"
          ? "Present"
          : item.status === "absent"
          ? "Absent"
          : item.status === "holiday"
          ? "Holiday"
          : item.status === "future"
          ? "Future"
          : "Not Marked";
      return `${escapedRollNo},"${studentName}","${dateStr}","${dayName}","${statusLabel}"`;
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = csvTimeframe === "month"
      ? `attendance_${sanitizedStudent}_month_${monthName}.csv`
      : `attendance_${sanitizedStudent}_weekly_Week${weekNum}_${monthName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 fade-in h-full flex flex-col pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CalendarIcon className="w-5 h-5 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Attendance Calendar</h1>
          </div>
          <p className="text-sm text-gray-500">
            Monthly academic attendance statement and official CSV export.
          </p>
        </div>

        {/* Action Controls: CSV Exporter & View Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* CSV Scope Config & Download */}
          <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
            <select
              value={csvTimeframe}
              onChange={(e) => setCsvTimeframe(e.target.value as "month" | "week")}
              className="px-2 py-1.5 text-xs font-semibold text-gray-700 bg-transparent outline-none cursor-pointer border-r border-gray-200 mr-1"
            >
              <option value="month">Current Month</option>
              <option value="week">Past 7 Days</option>
            </select>
            <button
              onClick={handleDownloadCsv}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
              title="Download CSV Statement"
            >
              {downloadSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                  Downloaded!
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download CSV
                </>
              )}
            </button>
          </div>

          {/* Calendar View Toggle */}
          <div className="flex p-1 bg-white border border-gray-200 rounded-xl shadow-sm">
            <button
              onClick={() => setPeriod("week")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                period === "week" ? "bg-emerald-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Past 7 Days
            </button>
            <button
              onClick={() => setPeriod("month")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                period === "month" ? "bg-emerald-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Current Month
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Calendar Statement Card */}
      <div className="relative flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[520px]">
        {/* Report Header */}
        <div className="relative z-10 px-8 py-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center bg-gray-50/50">
          <div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider mb-1">
              Official Roster
            </span>
            <h2 className="text-xl font-bold text-gray-900">{currentMonthName}</h2>
          </div>
          <div className="mt-4 md:mt-0 flex gap-6 text-right">
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Student</p>
              <p className="text-gray-900 font-semibold text-sm">{studentInfo?.name || "Student"}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Class</p>
              <p className="text-gray-900 font-semibold text-sm">{studentInfo?.class || "Roster"}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Attendance Rate</p>
              <p className="text-emerald-600 font-bold text-sm">{studentInfo?.attendancePercentage ?? 0}%</p>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="relative z-10 flex-1 p-4 md:p-8">
          {isLoading ? (
            <div className="w-full h-64 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-2 md:gap-3">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="text-center text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 truncate">
                  {day}
                </div>
              ))}

              {/* Mathematically exact weekday padding for Monday-first calendar */}
              {period === "month" &&
                Array.from({ length: firstDayWeekday }).map((_, i) => (
                  <div
                    key={`offset-${i}`}
                    className="aspect-square rounded-xl border border-dashed border-gray-100 bg-gray-50/30"
                  />
                ))}

              {calendarData.map((data, index) => (
                <div
                  key={`day-${index}`}
                  className={`
                    aspect-square rounded-xl flex flex-col items-center justify-center border transition-all hover:scale-105 cursor-default p-1
                    ${data.status === "present" ? "bg-emerald-50/80 border-emerald-200 text-emerald-700" : ""}
                    ${data.status === "absent" ? "bg-red-50/80 border-red-200 text-red-700" : ""}
                    ${data.status === "future" ? "bg-white border-gray-100 text-gray-300" : ""}
                    ${data.status === "holiday" ? "bg-indigo-50/50 border-indigo-100 text-indigo-700" : ""}
                    ${data.status === "unmarked" ? "bg-gray-50/60 border-gray-100 text-gray-400" : ""}
                  `}
                >
                  <span
                    className={`text-sm md:text-base font-bold ${
                      data.status === "present"
                        ? "text-emerald-700"
                        : data.status === "absent"
                        ? "text-red-600"
                        : data.status === "holiday"
                        ? "text-indigo-600"
                        : "text-gray-400"
                    }`}
                  >
                    {data.day}
                  </span>

                  {data.status === "holiday" && (
                    <span className="hidden sm:block text-[9px] font-bold text-indigo-500 uppercase tracking-wider mt-0.5">
                      Holiday
                    </span>
                  )}
                  {data.status === "present" && (
                    <span className="hidden sm:block text-[9px] font-bold text-emerald-600 uppercase tracking-wider mt-0.5">
                      Present
                    </span>
                  )}
                  {data.status === "absent" && (
                    <span className="hidden sm:block text-[9px] font-bold text-red-500 uppercase tracking-wider mt-0.5">
                      Absent
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
