import { AdminSidebar } from "@/components/dashboard/AdminSidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Subtle Background decor */}
      <DashboardBackground role="admin" />
      
      <AdminSidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
