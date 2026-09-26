"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Download, Calendar as CalendarIcon, CheckCircle2, ChevronLeft, ChevronRight, User, BookOpen, Percent } from "lucide-react";
import { api } from "@/lib/api";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export default function StudentStatsPage() {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const [csvTimeframe, setCsvTimeframe] = useState<"month" | "week">("month");
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState<number>(0);

  const now = new Date();
  const currentYear = viewDate.getFullYear();
  const currentMonthIndex = viewDate.getMonth();
  const currentMonthName = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const isCurrentMonth = viewDate.getFullYear() === now.getFullYear() && viewDate.getMonth() === now.getMonth();
  const isPastMonth = viewDate < new Date(now.getFullYear(), now.getMonth(), 1);
  const todayDate = now.getDate();

  // Dynamic first day offset (Monday-first: Mon=0, Tue=1, ..., Sun=6)
  const firstDayWeekday = (new Date(currentYear, currentMonthIndex, 1).getDay() + 6) % 7;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [calData, infoData] = await Promise.all([
          api.getStudentAttendanceCalendar(period, currentYear, currentMonthIndex + 1),
          api.getStudentInfo(),
        ]);

        if (period === "month") {
          const recordMap = new Map<string, string>();
          if (Array.isArray(calData)) {
            calData.forEach((item: any) => {
              if (item) {
                if (item.date) {
                  recordMap.set(item.date, item.status ? item.status.toLowerCase() : "unmarked");
                } else if (item.day) {
                  const fallbackIso = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}-${String(item.day).padStart(2, "0")}`;
                  recordMap.set(fallbackIso, item.status ? item.status.toLowerCase() : "unmarked");
                }
              }
            });
          }

          const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
          const denseMonthData = [];

          for (let d = 1; d <= daysInMonth; d++) {
            const dayDate = new Date(currentYear, currentMonthIndex, d);
            const dayOfWeek = dayDate.getDay(); // 0 = Sun, 5 = Fri
            const isoDate = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
            let status = recordMap.get(isoDate);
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
  }, [period, viewDate, currentYear, currentMonthIndex]);

  const handlePrevMonth = () => {
    setSlideDirection(-1);
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setSlideDirection(1);
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    setSelectedDay(null);
  };

  const handleDownloadCsv = async () => {
    try {
      await api.downloadStudentAttendanceCsv(
        csvTimeframe,
        currentYear,
        currentMonthIndex + 1
      );
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to download student attendance CSV:", err);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 fade-in flex flex-col pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center space-x-3 mb-1.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center">
              <CalendarIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Attendance Calendar
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
            Monthly academic attendance statement, date status tracking, and official export.
          </p>
        </div>

        {/* Action Controls: CSV Exporter & View Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* CSV Scope Config & Download */}
          <div className="flex items-center bg-white dark:bg-[#0b1120] border border-gray-200/80 dark:border-slate-800 rounded-xl p-1 shadow-sm">
            <select
              value={csvTimeframe}
              onChange={(e) => setCsvTimeframe(e.target.value as "month" | "week")}
              className="px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-slate-300 bg-transparent outline-none cursor-pointer border-r border-gray-200 dark:border-slate-800 mr-1"
            >
              <option value="month" className="dark:bg-slate-900">
                {isCurrentMonth ? "Current Month" : `Selected Month (${viewDate.toLocaleDateString("en-US", { month: "short" })})`}
              </option>
              <option value="week" className="dark:bg-slate-900">Current Week</option>
            </select>
            <button
              onClick={handleDownloadCsv}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
              title="Download CSV Statement"
            >
              {downloadSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400" />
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
          <div className="flex p-1 bg-white dark:bg-[#0b1120] border border-gray-200/80 dark:border-slate-800 rounded-xl shadow-sm">
            <button
              onClick={() => setPeriod("week")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                period === "week"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Past 7 Days
            </button>
            <button
              onClick={() => setPeriod("month")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                period === "month"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Month View
            </button>
          </div>
        </div>
      </div>

      {/* Main Calendar Card per Section 1-9 */}
      <div className="relative w-full bg-white dark:bg-[#0b1120] rounded-3xl shadow-sm border border-gray-200/80 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Calendar Header with Navigation and Roster Info */}
        <div className="px-6 md:px-8 py-5 border-b border-gray-100 dark:border-slate-800/80 flex flex-col md:flex-row justify-between items-center bg-gray-50/50 dark:bg-slate-900/40 gap-4">
          {/* Previous / Month / Next */}
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrevMonth}
              className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 shadow-sm hover:border-emerald-500/50 flex items-center justify-center text-gray-700 dark:text-slate-200 border border-gray-200/80 dark:border-slate-700 transition-all hover:scale-105 active:scale-95"
              title="Previous Month"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="text-center sm:text-left min-w-[180px]">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-0.5 border border-emerald-200/50 dark:border-emerald-800/50">
                Official Roster
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                {currentMonthName}
              </h2>
            </div>

            <button
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 shadow-sm hover:border-emerald-500/50 flex items-center justify-center text-gray-700 dark:text-slate-200 border border-gray-200/80 dark:border-slate-700 transition-all hover:scale-105 active:scale-95"
              title="Next Month"
              aria-label="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Roster Overview Cards */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500 dark:text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Student</p>
                <p className="text-gray-900 dark:text-white font-semibold truncate max-w-[120px]">{studentInfo?.name || "Student"}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500 dark:text-slate-400">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Class</p>
                <p className="text-gray-900 dark:text-white font-semibold">{studentInfo?.class || "Roster"}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Percent className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Rate</p>
                <p className="text-emerald-600 dark:text-emerald-400 font-bold">
                  <AnimatedNumber value={studentInfo?.attendancePercentage ?? 0} suffix="%" />
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Body */}
        <div className="p-4 sm:p-6 md:p-8">
          {isLoading ? (
            <div className="w-full h-80 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-medium text-gray-500 dark:text-slate-400">Loading attendance data...</span>
            </div>
          ) : (
            <div>
              {/* Weekday Header per Reference 1 */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 md:gap-3 mb-2 sm:mb-3">
                {[
                  { full: "MON", short: "M" },
                  { full: "TUE", short: "T" },
                  { full: "WED", short: "W" },
                  { full: "THU", short: "T" },
                  { full: "FRI", short: "F" },
                  { full: "SAT", short: "S" },
                  { full: "SUN", short: "S" },
                ].map((d, idx) => (
                  <div
                    key={`weekday-${idx}`}
                    className="py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-gray-50/80 dark:bg-slate-900/60 text-center border border-gray-100 dark:border-slate-800/80"
                  >
                    <span className="hidden sm:inline text-xs font-bold text-gray-700 dark:text-slate-300 tracking-wider">
                      {d.full}
                    </span>
                    <span className="sm:hidden text-[11px] font-bold text-gray-700 dark:text-slate-300">
                      {d.short}
                    </span>
                  </div>
                ))}
              </div>

              {/* 7-Column Date Grid with Smooth Navigation Animation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentMonthName}
                  initial={{ opacity: 0, x: slideDirection * 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -slideDirection * 10 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="grid grid-cols-7 gap-1.5 sm:gap-2.5 md:gap-3"
                >
                  {/* Monday-first leading padding for monthly calendar */}
                  {period === "month" &&
                    Array.from({ length: firstDayWeekday }).map((_, i) => (
                      <div
                        key={`offset-${i}`}
                        className="aspect-square min-h-[46px] sm:min-h-[64px] md:min-h-[76px] rounded-xl sm:rounded-2xl border border-dashed border-gray-100 dark:border-slate-800/40 bg-transparent"
                      />
                    ))}

                  {/* Day Cells with Exact Date States (§2 & §3) */}
                  {calendarData.map((data, index) => {
                    const isToday = isCurrentMonth && data.day === todayDate;
                    const isSelected = selectedDay === data.day;
                    const isPast = isPastMonth || (isCurrentMonth && data.day < todayDate);
                    const isFuture = (!isPastMonth && !isCurrentMonth && viewDate > now) || (isCurrentMonth && data.day > todayDate);

                    const isPresent = data.status === "present";
                    const isAbsent = data.status === "absent";
                    const isHoliday = data.status === "holiday";

                    // Base container classes
                    let cellBg = "bg-white dark:bg-slate-900/50 border-gray-200/70 dark:border-slate-800";
                    let numColor = "text-gray-900 dark:text-white";
                    let stateBadge: { text: string; bg: string; dot: string } | null = null;

                    if (isHoliday) {
                      cellBg = "bg-sky-50/70 dark:bg-sky-950/30 border-sky-200/80 dark:border-sky-800/50";
                      numColor = "text-sky-700 dark:text-sky-300";
                      stateBadge = {
                        text: "Holiday",
                        bg: "text-sky-700 dark:text-sky-300",
                        dot: "bg-sky-500",
                      };
                    } else if (isPresent) {
                      cellBg = "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/50";
                      numColor = "text-emerald-700 dark:text-emerald-300";
                      stateBadge = {
                        text: "Present",
                        bg: "text-emerald-700 dark:text-emerald-300",
                        dot: "bg-emerald-500",
                      };
                    } else if (isAbsent) {
                      cellBg = "bg-rose-50/70 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-800/50";
                      numColor = "text-rose-700 dark:text-rose-300";
                      stateBadge = {
                        text: "Absent",
                        bg: "text-rose-700 dark:text-rose-300",
                        dot: "bg-rose-500",
                      };
                    } else if (isFuture) {
                      cellBg = "bg-gray-50/30 dark:bg-slate-900/20 border-dashed border-gray-200/60 dark:border-slate-800/60";
                      numColor = "text-gray-400 dark:text-slate-500 font-normal";
                    } else if (isPast) {
                      cellBg = "bg-gray-50/40 dark:bg-slate-900/30 border-gray-100 dark:border-slate-800/50";
                      numColor = "text-gray-500 dark:text-slate-400";
                    }

                    // Today Highlight per Section 2
                    let todayRing = "";
                    if (isToday) {
                      todayRing = "ring-2 ring-emerald-500 dark:ring-emerald-400 border-emerald-500 dark:border-emerald-400 shadow-md shadow-emerald-500/20";
                    }

                    // Selected State per Section 4
                    let selectedRing = "";
                    if (isSelected) {
                      selectedRing = "ring-2 ring-emerald-600 dark:ring-emerald-300 border-emerald-600 dark:border-emerald-300 shadow-lg scale-[1.02] z-10";
                    }

                    // Past fainted treatment per Section 2 (while preserving state indicators)
                    const pastOpacity = isPast && !isToday && !isSelected ? "opacity-90" : "";

                    return (
                      <button
                        key={`day-${index}`}
                        type="button"
                        onClick={() => setSelectedDay(data.day === selectedDay ? null : data.day)}
                        className={`aspect-square min-h-[46px] sm:min-h-[64px] md:min-h-[76px] rounded-xl sm:rounded-2xl flex flex-col items-center justify-between p-1 sm:p-2 md:p-2.5 border transition-all duration-150 hover:border-emerald-400/80 dark:hover:border-emerald-500/80 relative text-left ${cellBg} ${todayRing} ${selectedRing} ${pastOpacity}`}
                      >
                        {/* Top: Date Number & Today Tag */}
                        <div className="w-full flex items-center justify-between">
                          <span className={`text-sm sm:text-base font-bold ${numColor}`}>
                            {data.day}
                          </span>
                          {isToday && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm" title="Today" />
                          )}
                        </div>

                        {/* Bottom: State Indicator Badge or Dot */}
                        <div className="w-full flex items-center justify-start mt-auto">
                          {stateBadge ? (
                            <div className="flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${stateBadge.dot} flex-shrink-0`} />
                              <span className={`hidden sm:inline text-[9px] font-bold uppercase tracking-wider ${stateBadge.bg}`}>
                                {stateBadge.text}
                              </span>
                            </div>
                          ) : isFuture ? (
                            <span className="text-[9px] text-gray-300 dark:text-slate-600 hidden sm:inline">•</span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
