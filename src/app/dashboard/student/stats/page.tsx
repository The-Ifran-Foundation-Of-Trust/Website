"use client";

import { useState, useEffect } from "react";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

export default function StudentStatsPage() {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const [calendarData, setCalendarData] = useState<any[]>([]);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [calData, infoData] = await Promise.all([
          api.getStudentAttendanceCalendar(period),
          api.getStudentInfo()
        ]);
        setCalendarData(calData);
        setStudentInfo(infoData);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [period]);

  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 fade-in h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Image Stats</h1>
          </div>
          <p className="text-gray-500">
            Printable attendance reports and detailed calendar view.
          </p>
        </div>
        
        {/* Toggle */}
        <div className="flex p-1 bg-white border border-gray-200 rounded-xl shadow-sm">
          <button
            onClick={() => setPeriod("week")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              period === "week" ? "bg-emerald-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Past 7 Days
          </button>
          <button
            onClick={() => setPeriod("month")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              period === "month" ? "bg-emerald-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Past Month
          </button>
        </div>
      </div>

      {/* Main Content - Calendar Report */}
      <div className="relative flex-1 bg-white rounded-3xl shadow-glass-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
        {/* Watermark Logo */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
          <img src="/tift_logo.png" alt="Watermark" className="w-96 h-96 object-contain" />
        </div>

        {/* Report Header */}
        <div className="relative z-10 px-8 py-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-widest">Attendance Report</h2>
            <p className="text-gray-500 font-medium">{currentMonth}</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-8 text-right">
            <div>
<<<<<<< HEAD
              <p className="text-xs text-gray-600 uppercase tracking-wider font-semibold">Student Name</p>
              <p className="text-gray-900 font-medium">Rohan Sharma</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wider font-semibold">Class</p>
              <p className="text-gray-900 font-medium">Class IX</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wider font-semibold">Attendance</p>
              <p className="text-emerald-600 font-bold">85%</p>
=======
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Student Name</p>
              <p className="text-gray-900 font-medium">{studentInfo?.name || "..."}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Class</p>
              <p className="text-gray-900 font-medium">{studentInfo?.class || "..."}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Attendance</p>
              <p className="text-emerald-600 font-bold">{studentInfo?.attendancePercentage || 0}%</p>
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="relative z-10 flex-1 p-4 md:p-8">
          {isLoading ? (
            <div className="w-full h-full flex flex-col space-y-4 p-8">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-2 md:gap-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="text-center text-[10px] md:text-xs font-bold text-gray-600 uppercase tracking-widest mb-1 md:mb-2 truncate">
                  {day.charAt(0)}<span className="hidden sm:inline">{day.slice(1)}</span>
                </div>
              ))}
              
              {/* Dummy padding for first week alignment (simplified) */}
              <div className="aspect-square rounded-lg md:rounded-xl border border-dashed border-gray-200"></div>
              <div className="aspect-square rounded-lg md:rounded-xl border border-dashed border-gray-200"></div>
              
              {calendarData.map((data, index) => (
                <div 
                  key={index}
                  className={`
                    aspect-square rounded-lg md:rounded-xl flex flex-col items-center justify-center border transition-all hover:scale-105 cursor-default
                    ${data.status === 'present' ? 'bg-emerald-50 border-emerald-200' : ''}
                    ${data.status === 'absent' ? 'bg-orange-50 border-orange-200' : ''}
                    ${data.status === 'future' ? 'bg-white border-gray-100 text-gray-400' : ''}
                    ${data.status === 'holiday' ? 'bg-[repeating-linear-gradient(45deg,#f3f4f6,#f3f4f6_10px,#ffffff_10px,#ffffff_20px)] border-gray-200' : ''}
                  `}
                >
                  <span className={`text-sm md:text-lg font-bold ${
                    data.status === 'present' ? 'text-emerald-600' :
                    data.status === 'absent' ? 'text-orange-600' :
                    data.status === 'future' ? 'text-gray-500' : 'text-gray-600'
                  }`}>
                    {data.day}
                  </span>
                  
                  {data.status === 'holiday' && (
                    <span className="hidden sm:block text-[10px] font-bold text-gray-600 uppercase tracking-wider mt-1">Holiday</span>
                  )}
                  {data.status === 'present' && (
                    <span className="hidden sm:block text-[10px] font-bold text-emerald-600 uppercase tracking-wider mt-1">Present</span>
                  )}
                  {data.status === 'absent' && (
                    <span className="hidden sm:block text-[10px] font-bold text-orange-600 uppercase tracking-wider mt-1">Absent</span>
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
