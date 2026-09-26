"use client";

import { useState, useEffect } from "react";
import { Loader2, Download, Calendar as CalendarIcon, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";

export default function StudentStatsPage() {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const [csvTimeframe, setCsvTimeframe] = useState<"month" | "week">("month");
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(new Date());

  const now = new Date();
  const currentYear = viewDate.getFullYear();
  const currentMonthIndex = viewDate.getMonth();
  const currentMonthName = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const isCurrentMonth = viewDate.getFullYear() === now.getFullYear() && viewDate.getMonth() === now.getMonth();
  const todayDate = now.getDate();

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
          const denseMonthData = [];

          for (let d = 1; d <= daysInMonth; d++) {
            const dayDate = new Date(currentYear, currentMonthIndex, d);
            const dayOfWeek = dayDate.getDay(); // 0 = Sun, 5 = Fri
            let status = recordMap.get(d);
            if (!status) {
              if (dayOfWeek === 5) {
                status = "holiday";
              } else if (isCurrentMonth && d > todayDate) {
                status = "future";
              } else if (!isCurrentMonth && viewDate > now) {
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
  }, [period, viewDate]);

  const handleDownloadCsv = async () => {
    try {
      await api.downloadStudentAttendanceCsv(csvTimeframe);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to download student attendance CSV:", err);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 fade-in flex flex-col pb-12">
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
              <option value="week">Current Week</option>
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
      <div className="relative w-full bg-white/80 dark:bg-gray-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-100 dark:border-white/10 flex flex-col transition-all">
        {/* Report Header with Navigation */}
        <div className="px-6 md:px-8 py-5 border-b border-gray-100 dark:border-white/10 flex flex-col md:flex-row justify-between items-center bg-gray-50/50 dark:bg-white/[0.02] gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}
              className="w-9 h-9 rounded-xl bg-white dark:bg-white/10 shadow-sm hover:shadow flex items-center justify-center text-gray-800 dark:text-gray-200 border border-gray-200/80 dark:border-white/10 transition-all hover:scale-105"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-0.5">
                Official Roster
              </span>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">{currentMonthName}</h2>
            </div>
            <button
              onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}
              className="w-9 h-9 rounded-xl bg-white dark:bg-white/10 shadow-sm hover:shadow flex items-center justify-center text-gray-800 dark:text-gray-200 border border-gray-200/80 dark:border-white/10 transition-all hover:scale-105"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-6 text-right items-center">
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Student</p>
              <p className="text-gray-900 dark:text-gray-100 font-semibold text-sm">{studentInfo?.name || "Student"}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Class</p>
              <p className="text-gray-900 dark:text-gray-100 font-semibold text-sm">{studentInfo?.class || "Roster"}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Attendance Rate</p>
              <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">{studentInfo?.attendancePercentage ?? 0}%</p>
            </div>
          </div>
        </div>

        {/* Calendar Grid Container with smooth custom scrollbar */}
        <div className="relative z-10 p-4 md:p-8 overflow-y-auto max-h-[620px] custom-scrollbar">
          {isLoading ? (
            <div className="w-full h-64 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
          ) : (
            <div>
              {/* Weekday pill headers per reference design */}
              <div className="grid grid-cols-7 gap-2 md:gap-3 mb-3">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => (
                  <div
                    key={`weekday-${idx}`}
                    className="aspect-square max-w-[48px] mx-auto w-full rounded-xl bg-white dark:bg-white/10 text-gray-900 dark:text-white font-extrabold shadow-sm flex items-center justify-center text-xs md:text-sm border border-gray-200/60 dark:border-white/10"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Days grid */}
              <div className="grid grid-cols-7 gap-2 md:gap-3">
                {/* Mathematically exact weekday padding for Monday-first calendar */}
                {period === "month" &&
                  Array.from({ length: firstDayWeekday }).map((_, i) => (
                    <div
                      key={`offset-${i}`}
                      className="aspect-square max-w-[68px] mx-auto w-full rounded-2xl border border-dashed border-gray-200/50 dark:border-white/5 bg-transparent"
                    />
                  ))}

                {calendarData.map((data, index) => {
                  const isToday = isCurrentMonth && data.day === todayDate;

                  let statusClasses = "";
                  let textClasses = "";
                  let badgeLabel = "";

                  if (data.status === "present") {
                    statusClasses = "bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.25)]";
                    textClasses = "text-emerald-600 dark:text-emerald-400 font-bold";
                    badgeLabel = "Present";
                  } else if (data.status === "absent") {
                    statusClasses = "bg-rose-500/20 border-rose-500/40 text-rose-600 dark:text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.35)]";
                    textClasses = "text-rose-600 dark:text-rose-400 font-bold";
                    badgeLabel = "Absent";
                  } else if (data.status === "holiday") {
                    statusClasses = "bg-sky-500/20 border-sky-500/40 text-sky-600 dark:text-sky-400 shadow-[0_0_10px_rgba(14,165,233,0.25)]";
                    textClasses = "text-sky-600 dark:text-sky-400 font-bold";
                    badgeLabel = "Holiday";
                  } else if (data.status === "unmarked") {
                    statusClasses = "bg-white/10 dark:bg-white/5 border-white/20 dark:border-white/10 backdrop-blur-md text-gray-500 dark:text-gray-400 font-medium";
                    textClasses = "text-gray-500 dark:text-gray-400 font-medium";
                  } else {
                    // future
                    statusClasses = "bg-transparent border-transparent hover:bg-white/5 text-gray-400/60 dark:text-gray-500/50 font-normal";
                    textClasses = "text-gray-400/60 dark:text-gray-500/50 font-normal";
                  }

                  const todayBorder = isToday
                    ? "ring-2 ring-emerald-500 border-emerald-600/80 dark:ring-emerald-400 dark:border-emerald-500/80 shadow-lg shadow-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/40"
                    : "";

                  return (
                    <div
                      key={`day-${index}`}
                      className={`aspect-square max-w-[68px] mx-auto w-full rounded-2xl flex flex-col items-center justify-center border transition-all hover:scale-105 cursor-default p-1 relative ${statusClasses} ${todayBorder}`}
                    >
                      <span className={`text-sm md:text-base ${textClasses}`}>
                        {data.day}
                      </span>
                      {badgeLabel && (
                        <span className="hidden sm:block text-[8px] font-bold uppercase tracking-wider mt-0.5 opacity-90">
                          {badgeLabel}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
