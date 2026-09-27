"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  User,
  BookOpen,
  Percent,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { TiftCenterLoader } from "@/components/ui/TiftCenterLoader";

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
        const fetchNow = new Date();
        const fetchIsCurrentMonth =
          viewDate.getFullYear() === fetchNow.getFullYear() &&
          viewDate.getMonth() === fetchNow.getMonth();
        const fetchTodayDate = fetchNow.getDate();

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
              if (dayOfWeek === 5 || dayOfWeek === 0) {
                // Friday and Sunday are weekly institutional holidays
                status = "holiday";
              } else if (fetchIsCurrentMonth && d > fetchTodayDate) {
                status = "future";
              } else if (!fetchIsCurrentMonth && viewDate > fetchNow) {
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

  // Find active selected day record
  const selectedDayRecord = selectedDay ? calendarData.find((d) => d.day === selectedDay) : null;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 sm:space-y-8 flex flex-col pb-16 relative">
      {/* Subtle Ambient Emerald Background Glow (§5) */}
      <div
        className="absolute top-28 left-1/2 -translate-x-1/2 w-80 sm:w-96 md:w-[32rem] h-80 sm:h-96 md:h-[32rem] bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* Header & Controls Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center space-x-3 mb-1.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center shadow-sm">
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
          <div className="flex items-center bg-white/90 dark:bg-[#070e17]/90 border border-gray-200/80 dark:border-slate-800 rounded-xl p-1 shadow-sm backdrop-blur-md">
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
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors active:scale-95"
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
          <div className="flex p-1 bg-white/90 dark:bg-[#070e17]/90 border border-gray-200/80 dark:border-slate-800 rounded-xl shadow-sm backdrop-blur-md">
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

      {/* Official Roster Overview Bar */}
      <div className="w-full bg-white/80 dark:bg-[#070e17]/80 backdrop-blur-md rounded-2xl border border-gray-200/80 dark:border-white/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 uppercase tracking-wider border border-emerald-200/50 dark:border-emerald-800/50">
            Official Roster
          </span>
          <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">Academic Year 2026</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500 dark:text-slate-400">
              <User className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Student</p>
              <p className="text-gray-900 dark:text-white font-semibold truncate max-w-[140px]">{studentInfo?.name || "Student"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500 dark:text-slate-400">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Class</p>
              <p className="text-gray-900 dark:text-white font-semibold">{studentInfo?.class || "Class IX"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Percent className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Attendance Rate</p>
              <p className="text-emerald-600 dark:text-emerald-400 font-bold">
                <AnimatedNumber value={studentInfo?.attendancePercentage ?? 0} suffix="%" />
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Calendar Surface (Design Reference Inspired) */}
      <div className="relative w-full bg-white/90 dark:bg-[#070e17]/85 backdrop-blur-2xl rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.06)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] p-5 sm:p-7 md:p-9 flex flex-col transition-colors duration-200">
        {/* Calendar Header with Prev / Month Title / Next Controls */}
        <div className="flex items-center justify-between w-full mb-6 sm:mb-8">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white hover:bg-slate-50 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-center transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            title="Previous Month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white select-none">
            {currentMonthName}
          </h2>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white hover:bg-slate-50 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-center transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            title="Next Month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Loading Indicator using TiftCenterLoader (§18, §19) */}
        {isLoading ? (
          <div className="w-full h-80 flex flex-col items-center justify-center">
            <TiftCenterLoader size="md" text="Loading attendance calendar..." />
          </div>
        ) : (
          <div className="w-full">
            {/* Weekday Header Pills per Reference 1 (§14 - §16) */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-3 md:gap-4 mb-3 sm:mb-4">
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
                  className="py-2 sm:py-2.5 rounded-xl bg-white dark:bg-white/[0.08] border border-slate-200/90 dark:border-white/10 text-center shadow-sm select-none"
                >
                  <span className="hidden sm:inline text-xs md:text-sm font-bold tracking-wider text-slate-800 dark:text-slate-200">
                    {d.full}
                  </span>
                  <span className="sm:hidden text-xs font-bold text-slate-800 dark:text-slate-200">
                    {d.short}
                  </span>
                </div>
              ))}
            </div>

            {/* 7-Column Date Grid with Fast Smooth Navigation Animation (§17 - §45) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentMonthName + period}
                initial={{ opacity: 0, x: slideDirection * 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -slideDirection * 8 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="grid grid-cols-7 gap-1.5 sm:gap-3 md:gap-4"
              >
                {/* Monday-first leading padding for monthly calendar */}
                {period === "month" &&
                  Array.from({ length: firstDayWeekday }).map((_, i) => (
                    <div
                      key={`offset-${i}`}
                      className="aspect-square w-full min-h-[44px] sm:min-h-[58px] md:min-h-[68px] rounded-2xl"
                      aria-hidden="true"
                    />
                  ))}

                {/* Day Cells: Centered numbers, clean whitespace, state containers (§18 - §40) */}
                {calendarData.map((data, index) => {
                  const isToday = isCurrentMonth && data.day === todayDate;
                  const isSelected = selectedDay === data.day;
                  const isPast = isPastMonth || (isCurrentMonth && data.day < todayDate);
                  const isFuture =
                    data.status === "future" ||
                    (!isPastMonth && !isCurrentMonth && viewDate > now) ||
                    (isCurrentMonth && data.day > todayDate);

                  const isPresent = data.status === "present";
                  const isAbsent = data.status === "absent";
                  const isHoliday = data.status === "holiday";

                  // Styling resolution:
                  // Reference 1 rule (§18): Normal dates sit cleanly on surface with whitespace.
                  // Only meaningful states receive containers/borders.
                  let containerStyles = "hover:bg-slate-100/80 dark:hover:bg-white/5";
                  let numberStyles = "text-slate-800 dark:text-slate-200 font-semibold";
                  let badgeLabel: string | null = null;
                  let badgeStyles = "";

                  if (isToday) {
                    // Today: TIFT green border + subtle glow + green tint
                    containerStyles =
                      "border-2 border-emerald-500 dark:border-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/15 shadow-[0_0_12px_rgba(16,185,129,0.22)]";
                    numberStyles = "text-slate-900 dark:text-white font-extrabold";
                    badgeLabel = isHoliday ? "Holiday" : isPresent ? "Present" : isAbsent ? "Absent" : "Today";
                    badgeStyles = isHoliday
                      ? "text-cyan-700 dark:text-cyan-300 font-bold"
                      : isPresent
                      ? "text-emerald-700 dark:text-emerald-300 font-bold"
                      : isAbsent
                      ? "text-rose-700 dark:text-rose-300 font-bold"
                      : "text-emerald-700 dark:text-emerald-400 font-bold";
                  } else if (isHoliday) {
                    // Holiday: Cool cyan treatment per §31, §32, §33
                    containerStyles =
                      "bg-cyan-500/10 dark:bg-cyan-950/40 border border-cyan-400/40 dark:border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.15)]";
                    numberStyles = "text-cyan-800 dark:text-cyan-200 font-bold";
                    badgeLabel = "Holiday";
                    badgeStyles = "text-cyan-700 dark:text-cyan-300 font-bold";
                  } else if (isPresent) {
                    // Present: TIFT green subtle surface
                    containerStyles =
                      "bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-400/40 dark:border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.12)]";
                    numberStyles = "text-emerald-800 dark:text-emerald-200 font-bold";
                    badgeLabel = "Present";
                    badgeStyles = "text-emerald-700 dark:text-emerald-400 font-bold";
                  } else if (isAbsent) {
                    // Absent: Restrained red surface per §27 - §29
                    containerStyles =
                      "bg-rose-500/10 dark:bg-rose-950/40 border border-rose-400/40 dark:border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.12)]";
                    numberStyles = "text-rose-800 dark:text-rose-200 font-bold";
                    badgeLabel = "Absent";
                    badgeStyles = "text-rose-700 dark:text-rose-400 font-bold";
                  } else if (isFuture) {
                    // Future date: subtle, clean, upcoming
                    numberStyles = "text-slate-400/70 dark:text-slate-600 font-medium";
                  } else if (isPast) {
                    // Past date: faint/subdued per §34 - §36
                    numberStyles = "text-slate-400 dark:text-slate-500 font-medium";
                  }

                  // Selected date container enhancement per §38
                  let selectedRing = "";
                  if (isSelected) {
                    selectedRing =
                      "ring-2 ring-emerald-500 dark:ring-emerald-400 shadow-lg scale-[1.04] z-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700";
                  }

                  // Accessible label
                  const ariaLabelText = `${currentMonthName.split(" ")[0]} ${data.day}, ${currentYear}${
                    isToday ? ", Today" : ""
                  }${isPresent ? ", Present" : ""}${isAbsent ? ", Absent" : ""}${
                    isHoliday ? ", Holiday" : ""
                  }`;

                  return (
                    <button
                      key={`day-${index}`}
                      type="button"
                      aria-label={ariaLabelText}
                      onClick={() => setSelectedDay(data.day === selectedDay ? null : data.day)}
                      className={`aspect-square w-full min-h-[46px] sm:min-h-[58px] md:min-h-[68px] rounded-2xl flex flex-col items-center justify-center p-1 transition-all duration-150 relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-95 ${containerStyles} ${selectedRing}`}
                    >
                      {/* Centered Date Number */}
                      <span className={`text-sm sm:text-base md:text-lg tracking-tight leading-none ${numberStyles}`}>
                        {data.day}
                      </span>

                      {/* State Label: uppercase bold text matching specification (§2, §31, §33) */}
                      {badgeLabel ? (
                        <span className={`text-[8px] sm:text-[9px] font-black uppercase tracking-wider mt-1 leading-none ${badgeStyles}`}>
                          {badgeLabel}
                        </span>
                      ) : (
                        <div className="h-2.5" />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Selected Date Details Panel (§42) */}
            <AnimatePresence>
              {selectedDayRecord && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                  className="mt-6 pt-5 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold">
                      {selectedDayRecord.day}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {currentMonthName.split(" ")[0]} {selectedDayRecord.day}, {currentYear}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {selectedDayRecord.day === todayDate && isCurrentMonth ? "Today's Schedule" : "Daily Academic Attendance"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        selectedDayRecord.status === "present"
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
                          : selectedDayRecord.status === "absent"
                          ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60"
                          : selectedDayRecord.status === "holiday"
                          ? "bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-800/60"
                          : selectedDayRecord.status === "future"
                          ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      Status: {selectedDayRecord.status || "Unmarked"}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedDay(null)}
                      className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      title="Clear selection"
                      aria-label="Clear selection"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Calendar Legend per §2 (§24 - §36) */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-500 dark:text-slate-400 pt-1 select-none">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-lg border-2 border-emerald-500 dark:border-emerald-400 bg-emerald-500/15" />
          <span>Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-emerald-500" />
          </div>
          <span>Present</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-lg border border-rose-500/30 bg-rose-500/10 flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-rose-500" />
          </div>
          <span>Absent</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-cyan-500" />
          </div>
          <span>Holiday</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/50 dark:border-white/5" />
          <span>Past / Upcoming</span>
        </div>
      </div>
    </div>
  );
}
