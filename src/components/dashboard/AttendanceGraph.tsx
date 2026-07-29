"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api } from "@/lib/api";

export function AttendanceGraph() {
  const [graphData, setGraphData] = useState<Array<{ name: string; attendance: number }>>([]);

  useEffect(() => {
    api.getTeacherAttendanceGraph()
      .then((res) => {
        const formatted = res.map((item) => ({
          name: item.dayName,
          attendance: item.attendancePercentage,
        }));
        setGraphData(formatted);
      })
      .catch((err) => console.error("Failed to load attendance graph:", err));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.4 }}
      className="flex-1 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 flex flex-col min-h-[420px]"
    >
      <div className="mb-8">
        <h3 className="text-xl font-semibold tracking-tight text-gray-900 mb-1">
          Past 7 Days Attendance
        </h3>
        <p className="text-sm text-gray-500">
          Overview of average daily attendance across all your classes.
        </p>
      </div>

      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={graphData.length > 0 ? graphData : []} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 13 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 13 }}
              dx={-10}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #f3f4f6",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                padding: "12px",
              }}
              itemStyle={{ color: "#047857", fontWeight: 500 }}
              labelStyle={{ color: "#6b7280", marginBottom: "4px" }}
              cursor={{ stroke: "#e5e7eb", strokeWidth: 2, strokeDasharray: "4 4" }}
            />
            <Line
              type="monotone"
              dataKey="attendance"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
              activeDot={{ r: 6, strokeWidth: 0, fill: "#059669" }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
