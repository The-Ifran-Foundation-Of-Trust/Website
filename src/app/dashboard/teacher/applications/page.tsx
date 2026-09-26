import { ApplicationsTable } from "@/components/dashboard/ApplicationsTable";
import { ClipboardList } from "lucide-react";

export default function ApplicationsPage() {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 dark:border dark:border-emerald-900/50 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Student Applications</h1>
          </div>
          <p className="text-gray-500 dark:text-slate-400 text-sm">
            Review and accept pending registration requests from new students.
          </p>
        </div>
      </div>

      <ApplicationsTable />
    </div>
  );
}
